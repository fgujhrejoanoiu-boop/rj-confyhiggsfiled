import "./rolldown-runtime-BRpiWFbD.js";
import { n as safeSessionStorage } from "./safeStorage-BBAnGJwN.js";
import { t as handsPopupsToSystemBrowser } from "./desktopBrowser-CPms7R3W.js";
// src/platform/billing/billingRefresh.ts
var listeners = /* @__PURE__ */ new Set();
var checkoutOperationReader;
/**
* Registers a reader of billing state. The rails and operation stores that
* settle a mutation announce it through {@link refreshBilling} without
* knowing which readers exist, so the readers can sit above them in the
* import graph.
*/
function onBillingRefresh(listener) {
	listeners.add(listener);
	return () => {
		listeners.delete(listener);
	};
}
/** Starts every registered reader's refetch; settles once they all have. */
function refreshBilling(scope) {
	return Promise.allSettled(Array.from(listeners, (listener) => listener(scope)));
}
/**
* Registers the billing context's checkout-operation read, which knows the
* rail that serves the checkout. Only one context exists at a time.
*/
function provideCheckoutOperationReader(reader) {
	checkoutOperationReader = reader;
	return () => {
		if (checkoutOperationReader === reader) checkoutOperationReader = void 0;
	};
}
/**
* Reads the checkout rail's status, which resumes any operation the server
* reports pending. True once that operation was adopted; false while no
* billing context is registered.
*/
async function readCheckoutOperation() {
	return await checkoutOperationReader?.() ?? false;
}
// src/platform/billing/refreshOnReturn.ts
/**
* Runs `refresh` with each return to this tab, plus one for a return that lands
* mid-refresh. The returned function disarms it and drops that queued one.
*/
function registerRefreshOnReturn(refresh) {
	let away = true;
	let inFlight = false;
	let queued;
	const run = (returned) => {
		inFlight = true;
		refresh(returned).finally(() => {
			inFlight = false;
			const next = queued;
			queued = void 0;
			if (next) run(next);
		});
	};
	const onLeave = () => {
		away = true;
	};
	const onReturn = (returned) => {
		if (!away) return;
		away = false;
		if (inFlight) {
			queued = returned;
			return;
		}
		run(returned);
	};
	const onVisibilityChange = (event) => {
		if (document.visibilityState === "visible") onReturn(event);
		else onLeave();
	};
	document.addEventListener("visibilitychange", onVisibilityChange);
	window.addEventListener("focus", onReturn);
	window.addEventListener("blur", onLeave);
	return () => {
		queued = void 0;
		document.removeEventListener("visibilitychange", onVisibilityChange);
		window.removeEventListener("focus", onReturn);
		window.removeEventListener("blur", onLeave);
	};
}
// src/platform/billing/billingTab.ts
var OPENING_PAGE_STYLE = `
html, body { height: 100%; margin: 0; }
body { display: flex; align-items: center; justify-content: center; background: #171717; color: #fff; font-family: Inter, system-ui, sans-serif; }
main { display: flex; flex-direction: column; align-items: center; gap: 8px; text-align: center; }
h1 { margin: 8px 0 0; font-size: 16px; font-weight: 600; }
p { margin: 0; font-size: 12px; color: #8a8a8a; }
[role="progressbar"] { width: 20px; height: 20px; border: 2px solid #fff; border-right-color: transparent; border-radius: 50%; animation: spin 0.8s linear infinite; }
@keyframes spin { to { transform: rotate(360deg); } }
@media (prefers-reduced-motion: reduce) { [role="progressbar"] { animation: none; } }
`;
function paintOpeningPage(page, opening) {
	page.documentElement.lang = opening.lang;
	page.title = opening.tabTitle;
	const style = page.createElement("style");
	style.textContent = OPENING_PAGE_STYLE;
	const spinner = page.createElement("div");
	spinner.setAttribute("role", "progressbar");
	spinner.setAttribute("aria-label", opening.title);
	const heading = page.createElement("h1");
	heading.textContent = opening.title;
	const detail = page.createElement("p");
	detail.textContent = opening.detail;
	const main = page.createElement("main");
	main.append(spinner, heading, detail);
	page.head.append(style);
	page.body.replaceChildren(main);
}
/** Opens a billing page in a new tab; `false` only when the browser blocked it. */
function openBillingUrl(url) {
	return window.open(url, "_blank") !== null || handsPopupsToSystemBrowser();
}
/**
* Reserves a billing tab during the click, before its URL is known; `null`
* when the browser blocked it. On Desktop the open waits for the URL.
* `opening` is shown in the reserved tab until it navigates.
*/
function reserveBillingTab(opening) {
	if (handsPopupsToSystemBrowser()) return {
		navigate: (url) => {
			window.open(url, "_blank");
		},
		close: () => {}
	};
	const tab = window.open("", "_blank");
	if (!tab) return null;
	tab.opener = null;
	if (opening) paintOpeningPage(tab.document, opening);
	return {
		navigate: (url) => {
			tab.location.href = url;
		},
		close: () => tab.close()
	};
}
/** The route an intent occupies, e.g. `/v1/checkout`. */
function billingIntentPath(intent) {
	return `/v1/${intent}`;
}
/**
* Where in a product the customer asked for billing. A value outside this list
* is read as no source.
*/
var BILLING_SOURCES = [
	"subscription_required",
	"out_of_credits",
	"top_up_blocked",
	"deep_link",
	"subscribe_to_run",
	"subscribe_now_button",
	"upgrade_to_add_credits",
	"settings_billing_panel",
	"avatar_menu_plans",
	"team_members_panel",
	"invite_member_upsell",
	"upload_model_upgrade",
	"team_upgrade_resume",
	"free_tier_quota",
	"agent_paywall"
];
function isBillingSource(value) {
	return BILLING_SOURCES.some((source) => source === value);
}
// packages/billing-contract/src/identifiers.ts
/**
* The charset every free-form identifier in the contract shares: plan slugs,
* correlation ids, workspace ids, and the reference billing hands back. It is
* deliberately narrower than what a URL permits, so nothing that survives it
* can carry a path separator, a query delimiter, or a percent escape into a
* downstream URL.
*/
var CONTRACT_IDENTIFIER = /^[A-Za-z0-9_-]{1,128}$/;
function isContractIdentifier(value) {
	return CONTRACT_IDENTIFIER.test(value);
}
// src/platform/billing/utils/paymentIntentSource.ts
var FROM_ADD_CREDITS_CLICK = {
	credits_panel: "settings_billing_panel",
	avatar_menu: "avatar_menu_plans",
	settings_billing_panel: "settings_billing_panel",
	deep_link: "deep_link",
	agent_paywall: "agent_paywall"
};
var FROM_JOURNEY_ENTRY = /* @__PURE__ */ new Map([
	["deep_link", "deep_link"],
	["settings_billing", "settings_billing_panel"],
	["agent_paywall", "agent_paywall"]
]);
/** The one source list's value for the control a customer clicked to add credits. */
function paymentIntentSourceForAddCreditsClick(source) {
	return FROM_ADD_CREDITS_CLICK[source];
}
/**
* The one source list's value for a checkout journey's entry source, when the
* entry source names one. `pricing`, `recovery`, `other` and `unknown` say
* where the customer was, not which control they used.
*/
function paymentIntentSourceForJourneyEntry(source) {
	return FROM_JOURNEY_ENTRY.get(source);
}
// src/platform/billing/utils/checkoutJourney.ts
/**
* One lifecycle owner for a checkout journey's frozen entry context and
* durable resume metadata, shared by the subscription and top-up rails and
* by both rollout arms. The journey identity and its server-assigned arm are
* captured once at entry and preserved across reload; a later flag refresh
* changes observed behaviour but never the frozen assignment. See
* ADR-AUTH-BILLING-0014 for the rail-neutral attempt context this extends.
*/
var CHECKOUT_JOURNEY_MAX_AGE_MS = 864e5;
var CHECKOUT_JOURNEY_STORAGE_KEY = "comfy.checkout.journey";
var EMBEDDED_CHECKOUT_FLAG_KEY = "embedded_checked_enabled";
var ENTRY_FLOWS = {
	initial_subscription: true,
	paid_upgrade: true,
	topup: true,
	other: true,
	unknown: true
};
var ENTRY_SOURCES = {
	pricing: true,
	deep_link: true,
	recovery: true,
	settings_billing: true,
	other: true,
	unknown: true,
	agent_paywall: true
};
function isAllowlisted(allowlist, value) {
	return typeof value === "string" && Object.hasOwn(allowlist, value);
}
function toEntryFlow(value) {
	return isAllowlisted(ENTRY_FLOWS, value) ? value : "unknown";
}
function toEntrySource(value) {
	return isAllowlisted(ENTRY_SOURCES, value) ? value : "unknown";
}
var PAYMENT_INTENT_ENTRY_SOURCES = { agent_paywall: "agent_paywall" };
function isMappedPaymentIntentSource(value) {
	return Object.hasOwn(PAYMENT_INTENT_ENTRY_SOURCES, value);
}
/**
* Entry source for a journey opened with `paymentIntentSource`.
*
* Takes a `string` rather than a `PaymentIntentSource` because this function
* owns the runtime hardening: its callers read the value from a Vue prop and a
* composable argument, neither of which TypeScript enforces at runtime. Own-key
* narrowing is what makes that safe — a bare lookup would resolve an inherited
* `Object.prototype` member (`'constructor'`, `'toString'`) truthy, so
* `?? fallback` would not fire and a non-`CheckoutEntrySource` value would
* reach the record, storage and every downstream phase.
*/
function resolveEntrySource(paymentIntentSource, fallback) {
	if (paymentIntentSource === void 0) return fallback;
	if (!isMappedPaymentIntentSource(paymentIntentSource)) return fallback;
	return PAYMENT_INTENT_ENTRY_SOURCES[paymentIntentSource] ?? fallback;
}
/**
* Freeze the rollout arm from the server feature response used at entry. An
* absent flag is `unavailable`, never a fabricated `control`, so an unknown
* assignment cannot masquerade as a resolved control arm downstream.
*/
function resolveCheckoutAssignment(serverFeatures) {
	if (!Object.hasOwn(serverFeatures, EMBEDDED_CHECKOUT_FLAG_KEY)) return { status: "unavailable" };
	return {
		status: "resolved",
		arm: serverFeatures[EMBEDDED_CHECKOUT_FLAG_KEY] === true ? "treatment" : "control"
	};
}
function createCheckoutJourneyRecord(input, now) {
	return {
		journey_id: createJourneyId(),
		entered_at: new Date(now).toISOString(),
		started_at_ms: now,
		actor_uid: input.actorUid,
		workspace_id: input.workspaceId,
		entry_flow: input.entryFlow,
		entry_source: input.entrySource,
		...input.paymentIntentSource !== void 0 && { payment_intent_source: input.paymentIntentSource },
		...input.intent !== void 0 && { intent: input.intent },
		assignment_status: input.assignment.status,
		...input.assignment.status === "resolved" && { assigned_arm: input.assignment.arm },
		...input.uiMode !== void 0 && { ui_mode: input.uiMode }
	};
}
function toCheckoutJourneyContext(record) {
	const base = {
		checkout_journey_id: record.journey_id,
		checkout_entered_at: record.entered_at,
		entry_flow: record.entry_flow,
		entry_source: record.entry_source,
		...record.ui_mode !== void 0 && { ui_mode: record.ui_mode },
		...record.billing_op_id !== void 0 && { billing_op_id: record.billing_op_id }
	};
	return record.assignment_status === "resolved" && record.assigned_arm !== void 0 ? {
		...base,
		assignment_status: "resolved",
		assigned_arm: record.assigned_arm
	} : {
		...base,
		assignment_status: "unavailable"
	};
}
function isCheckoutJourneyExpired(record, now) {
	return now - record.started_at_ms > CHECKOUT_JOURNEY_MAX_AGE_MS;
}
function journeyMatchesIdentity(record, identity) {
	return record.actor_uid === identity.actorUid && record.workspace_id === identity.workspaceId;
}
/**
* Recover an in-flight journey for the same actor, workspace, and purchase
* intent, or begin a new one. A changed actor/workspace or a different entry
* flow never inherits the previous context: the stale record is discarded and
* a fresh journey created.
*/
function resolveCheckoutJourney(input) {
	const now = Date.now();
	const existing = loadCheckoutJourney();
	const live = existing && !isCheckoutJourneyExpired(existing, now);
	if (live && journeyMatchesIdentity(existing, input) && existing.entry_flow === input.entryFlow && existing.intent === input.intent) return {
		status: "active",
		record: existing,
		resumed: true
	};
	if (live && existing.billing_op_id !== void 0) return { status: "blocked" };
	const record = createCheckoutJourneyRecord(input, now);
	saveCheckoutJourney(record);
	return {
		status: "active",
		record,
		resumed: false
	};
}
function getActiveCheckoutJourney() {
	return loadCheckoutJourney();
}
/**
* The source of the journey bound to `billingOpId`, for an operation event
* emitted by a tab that did not start it (a poll recovered after reload).
*/
function getCheckoutJourneyPaymentIntentSource(billingOpId) {
	const journey = loadCheckoutJourney();
	if (journey?.billing_op_id !== billingOpId) return void 0;
	return journey.payment_intent_source ?? paymentIntentSourceForJourneyEntry(journey.entry_source);
}
function bindOperationToCheckoutJourney(billingOpId) {
	const existing = loadCheckoutJourney();
	if (!existing) return null;
	if (existing.billing_op_id !== void 0) return existing.billing_op_id === billingOpId ? existing : null;
	const updated = {
		...existing,
		billing_op_id: billingOpId
	};
	saveCheckoutJourney(updated);
	return updated;
}
function clearCheckoutJourney() {
	inMemoryJourney = null;
	const removal = safeSessionStorage.remove(CHECKOUT_JOURNEY_STORAGE_KEY);
	const remaining = safeSessionStorage.read(CHECKOUT_JOURNEY_STORAGE_KEY);
	persistedJourneyIsStale = !removal.ok || !remaining.ok || remaining.value !== null;
}
var fallbackJourneyIdCounter = 0;
function createJourneyId() {
	if (typeof crypto !== "undefined" && "randomUUID" in crypto) return crypto.randomUUID();
	fallbackJourneyIdCounter += 1;
	return `journey-${Date.now()}-${fallbackJourneyIdCounter}`;
}
/**
* Session-scoped mirror so the journey stays consistent even when
* `sessionStorage` is unavailable (private mode, quota, disabled). Reload
* resilience still requires storage, but within a session the active journey
* never silently vanishes and `entered` is not re-emitted.
*/
var inMemoryJourney = null;
/**
* Set when a write to persistent storage failed, leaving a record there that no
* longer reflects this session. Rehydrating it would resurrect a journey the
* session already cleared, so persisted reads are suppressed until a write
* succeeds.
*/
var persistedJourneyIsStale = false;
function saveCheckoutJourney(record) {
	inMemoryJourney = record;
	persistedJourneyIsStale = safeSessionStorage.setItem(CHECKOUT_JOURNEY_STORAGE_KEY, JSON.stringify(record)) !== "ok";
}
function loadCheckoutJourney() {
	const record = inMemoryJourney ?? readPersistedJourney();
	if (!record) return null;
	if (isCheckoutJourneyExpired(record, Date.now())) {
		clearCheckoutJourney();
		return null;
	}
	inMemoryJourney = record;
	return record;
}
function readPersistedJourney() {
	if (persistedJourneyIsStale) return null;
	const raw = safeSessionStorage.getItem(CHECKOUT_JOURNEY_STORAGE_KEY);
	if (!raw) return null;
	try {
		const record = normalizeRecord(JSON.parse(raw));
		if (!record) {
			clearCheckoutJourney();
			return null;
		}
		return record;
	} catch {
		clearCheckoutJourney();
		return null;
	}
}
var UI_MODES = {
	embedded: true,
	full_page: true,
	hosted: true,
	unknown: true
};
function readIdentity(candidate) {
	const { journey_id, entered_at, started_at_ms, actor_uid, workspace_id } = candidate;
	return typeof journey_id === "string" && isContractIdentifier(journey_id) && typeof entered_at === "string" && !Number.isNaN(Date.parse(entered_at)) && typeof started_at_ms === "number" && Number.isFinite(started_at_ms) && typeof actor_uid === "string" && typeof workspace_id === "string" ? {
		journey_id,
		entered_at,
		started_at_ms,
		actor_uid,
		workspace_id
	} : null;
}
/**
* Enforce the assignment invariant on persisted records: resolved must carry an
* arm, unavailable must not. A contradictory record is rejected rather than
* replayed as a fabricated assignment.
*/
function readAssignment(candidate) {
	const status = candidate.assignment_status;
	const arm = candidate.assigned_arm;
	if (status === "unavailable") return arm === void 0 ? { assignment_status: "unavailable" } : null;
	if (status !== "resolved") return null;
	return arm === "control" || arm === "treatment" ? {
		assignment_status: "resolved",
		assigned_arm: arm
	} : null;
}
function readOptionalFields(candidate) {
	const { intent, ui_mode, billing_op_id, payment_intent_source } = candidate;
	return {
		...typeof payment_intent_source === "string" && isBillingSource(payment_intent_source) && { payment_intent_source },
		...typeof intent === "string" && { intent },
		...isAllowlisted(UI_MODES, ui_mode) && { ui_mode },
		...typeof billing_op_id === "string" && { billing_op_id }
	};
}
function normalizeRecord(value) {
	if (!value || typeof value !== "object") return null;
	const candidate = value;
	const identity = readIdentity(candidate);
	const assignment = readAssignment(candidate);
	if (!identity || !assignment) return null;
	return {
		...identity,
		entry_flow: toEntryFlow(candidate.entry_flow),
		entry_source: toEntrySource(candidate.entry_source),
		...assignment,
		...readOptionalFields(candidate)
	};
}
export { onBillingRefresh as _, getCheckoutJourneyPaymentIntentSource as a, refreshBilling as b, resolveEntrySource as c, isContractIdentifier as d, billingIntentPath as f, registerRefreshOnReturn as g, reserveBillingTab as h, getActiveCheckoutJourney as i, toCheckoutJourneyContext as l, openBillingUrl as m, clearCheckoutJourney as n, resolveCheckoutAssignment as o, isBillingSource as p, createJourneyId as r, resolveCheckoutJourney as s, bindOperationToCheckoutJourney as t, paymentIntentSourceForAddCreditsClick as u, provideCheckoutOperationReader as v, readCheckoutOperation as y };
