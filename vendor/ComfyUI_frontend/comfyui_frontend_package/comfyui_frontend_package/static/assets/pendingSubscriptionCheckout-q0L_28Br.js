import "./rolldown-runtime-BRpiWFbD.js";
import { n as safeSessionStorage } from "./safeStorage-BBAnGJwN.js";
// src/platform/billing/utils/pendingSubscriptionCheckout.ts
var STORAGE_KEY = "comfy:pending-subscription-checkout";
var MAX_AGE_MS = 864e5;
var CHECKOUT_TIERS = [
	"standard",
	"creator",
	"pro"
];
function isNonEmptyString(value) {
	return typeof value === "string" && value.length > 0;
}
function isBillingCycle(value) {
	return value === "monthly" || value === "yearly";
}
function isSelection(value) {
	if (!value || typeof value !== "object") return false;
	if (!("planMode" in value) || !("billingCycle" in value)) return false;
	if (!isBillingCycle(value.billingCycle)) return false;
	if (value.planMode === "personal") return "tierKey" in value && CHECKOUT_TIERS.some((tierKey) => tierKey === value.tierKey);
	return value.planMode === "team" && "teamCreditStopId" in value && isNonEmptyString(value.teamCreditStopId);
}
function isPendingCheckout(value, now) {
	if (!value || typeof value !== "object") return false;
	if (!("operationId" in value) || !isNonEmptyString(value.operationId) || !("workspaceId" in value) || !isNonEmptyString(value.workspaceId) || !("ownerUid" in value) || !isNonEmptyString(value.ownerUid) || !("attemptedAt" in value) || typeof value.attemptedAt !== "number" || !Number.isFinite(value.attemptedAt) || value.attemptedAt > now || now - value.attemptedAt > MAX_AGE_MS || !("selection" in value)) return false;
	return isSelection(value.selection);
}
function savePendingSubscriptionCheckout(checkout) {
	safeSessionStorage.setItem(STORAGE_KEY, JSON.stringify(checkout));
}
function getPendingSubscriptionCheckout(now = Date.now()) {
	try {
		const stored = safeSessionStorage.getItem(STORAGE_KEY);
		if (!stored) return null;
		const checkout = JSON.parse(stored);
		if (isPendingCheckout(checkout, now)) return checkout;
		safeSessionStorage.removeItem(STORAGE_KEY);
	} catch {
		safeSessionStorage.removeItem(STORAGE_KEY);
	}
	return null;
}
function clearPendingSubscriptionCheckout(operationId) {
	if (operationId) {
		if (getPendingSubscriptionCheckout()?.operationId !== operationId) return;
	}
	safeSessionStorage.removeItem(STORAGE_KEY);
}
var CLEARS_PENDING_POINTER = {
	pending: false,
	timeout: false,
	succeeded: true,
	failed: true,
	reconciliation_needed: true
};
function clearPendingSubscriptionCheckoutIfTerminal(operationId, status) {
	if (!CLEARS_PENDING_POINTER[status]) return;
	clearPendingSubscriptionCheckout(operationId);
}
export { savePendingSubscriptionCheckout as i, clearPendingSubscriptionCheckoutIfTerminal as n, getPendingSubscriptionCheckout as r, clearPendingSubscriptionCheckout as t };
