import "./rolldown-runtime-BRpiWFbD.js";
import { Hr as createSharedComposable, Kn as defaultDocument, ur as useEventListener } from "./vendor-reka-ui-CdjMsLQH.js";
import { Bt as shallowRef, P as computed, Pt as onScopeDispose, St as watch } from "./vendor-vue-core-xxWoVcO6.js";
import { n as useTelemetry } from "./src-lQcnQeYD.js";
import { i as reportError } from "./reportError-CUQVjaiG.js";
import { C as ingestApiClient, E as onCapabilityRevision, S as handleAxiosError, k as WorkspaceApiError, w as requestAuth, x as ingestApiUrl } from "./teamWorkspaceStore-CSah9ulw.js";
import { cn as zRetentionFlowResponse, sn as zRetentionAcceptance } from "./requestTimeout-GIQqyddr.js";
import { t as useFeatureFlags, u as localBillingWebEnabled } from "./useFeatureFlags-C-Rah0yy.js";
import { t as useWorkspaceIdentity } from "./workspaceIdentity-BwPVoJEf.js";
import { i as webSessionUser } from "./api-DTnuz4nY.js";
import { t as useWorkspaceBillingStateStore } from "./workspaceBillingStateStore-DPYQZ0_L.js";
import { i as useAuthStore, p as useApiKeyAuthStore } from "./authStore-DmAXxuET.js";
import { n as useCloudWebSessionStore } from "./cloudWebSessionStore-CEd_r6v0.js";
// packages/billing-core/src/client.ts
function throwIfSignalAborted(signal) {
	if (!signal?.aborted) return;
	throw signal.reason === void 0 ? new DOMException("This operation was aborted", "AbortError") : signal.reason;
}
function assertExclusivePaymentCredentials(options) {
	if (options.confirmationToken && options.savedPaymentMethodId) throw new TypeError("confirmationToken and savedPaymentMethodId are mutually exclusive");
}
var SERVED_TOP_UP_DENIALS = {
	not_a_member: true,
	not_workspace_owner: true,
	creator_only_provisioning: true,
	payment_past_due: true,
	tier_not_self_serve: true,
	subscription_status_unrecognized: true,
	topup_purchases_paused: true,
	free_plan: true,
	no_subscription: true,
	subscription_ended: true
};
function isBillingTopUpDenial(reason) {
	return Object.hasOwn(SERVED_TOP_UP_DENIALS, reason);
}
function parseBillingTopUpDenial(reason) {
	return reason !== void 0 && isBillingTopUpDenial(reason) ? reason : void 0;
}
function createBillingApi({ client, requestAuth, resolveUrl, handleError, trackBillingEvent }) {
	function handleAxiosError(error, operation) {
		return handleError(error, operation);
	}
	return {
		async getBillingStatus() {
			const auth = await requestAuth();
			try {
				return (await client.get(resolveUrl("/billing/status"), auth)).data;
			} catch (err) {
				handleAxiosError(err, "getBillingStatus");
			}
		},
		async getBillingBalance() {
			const auth = await requestAuth();
			try {
				return (await client.get(resolveUrl("/billing/balance"), auth)).data;
			} catch (err) {
				handleAxiosError(err, "getBillingBalance");
			}
		},
		async getBillingCapabilities(signal) {
			const auth = await requestAuth();
			try {
				return (await client.get(resolveUrl("/billing/capabilities"), {
					...auth,
					timeout: 1e4,
					signal
				})).data;
			} catch (err) {
				handleAxiosError(err, "getBillingCapabilities");
			}
		},
		async getBillingAutoReload() {
			const auth = await requestAuth();
			try {
				return (await client.get(resolveUrl("/billing/auto-reload"), {
					...auth,
					timeout: 1e4
				})).data;
			} catch (err) {
				handleAxiosError(err, "getBillingAutoReload");
			}
		},
		async getBillingPlans() {
			const auth = await requestAuth();
			try {
				return (await client.get(resolveUrl("/billing/plans"), auth)).data;
			} catch (err) {
				handleAxiosError(err, "getBillingPlans");
			}
		},
		async listSavedPaymentMethods() {
			const auth = await requestAuth();
			try {
				return (await client.get(resolveUrl("/billing/payment-methods"), auth)).data;
			} catch (err) {
				handleAxiosError(err, "listSavedPaymentMethods");
			}
		},
		async previewSubscribe(planSlug, options = {}) {
			const auth = await requestAuth();
			try {
				return (await client.post(resolveUrl("/billing/preview-subscribe"), {
					plan_slug: planSlug,
					team_credit_stop_id: options.teamCreditStopId,
					promotion_code: options.promotionCode
				}, auth)).data;
			} catch (err) {
				handleAxiosError(err, "previewSubscribe");
			}
		},
		async subscribe(planSlug, options = {}) {
			assertExclusivePaymentCredentials(options);
			const auth = await requestAuth();
			try {
				trackBillingEvent({
					operation: "subscription_checkout",
					stage: "request_sent",
					outcome: "pending"
				});
				const response = await client.post(resolveUrl("/billing/subscribe"), {
					plan_slug: planSlug,
					confirmation_token: options.confirmationToken || void 0,
					saved_payment_method_id: options.savedPaymentMethodId || void 0,
					promotion_code: options.promotionCode,
					quote_id: options.quoteId,
					quote_version: options.quoteVersion,
					return_url: options.returnUrl,
					cancel_url: options.cancelUrl,
					team_credit_stop_id: options.teamCreditStopId,
					billing_cycle: options.billingCycle,
					confirm_reactivation: options.confirmReactivation,
					proration_at: options.prorationAt
				}, auth);
				trackBillingEvent({
					operation: "subscription_checkout",
					stage: "checkout_received",
					outcome: "pending",
					billing_op_id: response.data.billing_op_id,
					checkout_status: response.data.status
				});
				return response.data;
			} catch (err) {
				handleAxiosError(err, "subscribe");
			}
		},
		async cancelSubscription(idempotencyKey) {
			const auth = await requestAuth();
			try {
				return (await client.post(resolveUrl("/billing/subscription/cancel"), { idempotency_key: idempotencyKey }, auth)).data;
			} catch (err) {
				handleAxiosError(err, "cancelSubscription");
			}
		},
		async prepareRetentionFlow() {
			const auth = await requestAuth();
			try {
				const response = await client.post(resolveUrl("/billing/retention/prepare"), {}, {
					...auth,
					timeout: 5e3
				});
				return zRetentionFlowResponse.parse(response.data);
			} catch (err) {
				handleAxiosError(err, "prepareRetentionFlow");
			}
		},
		async acceptRetentionOffer(sessionId) {
			const auth = await requestAuth();
			try {
				const response = await client.post(resolveUrl("/billing/retention/accept"), { session_id: sessionId }, auth);
				return zRetentionAcceptance.parse(response.data);
			} catch (err) {
				handleAxiosError(err, "acceptRetentionOffer");
			}
		},
		async recordRetentionFlowEvent(request) {
			const auth = await requestAuth();
			try {
				await client.post(resolveUrl("/billing/retention/events"), request, auth);
			} catch (err) {
				handleAxiosError(err, "recordRetentionFlowEvent");
			}
		},
		async resubscribe(idempotencyKey) {
			const auth = await requestAuth();
			try {
				return (await client.post(resolveUrl("/billing/subscription/resubscribe"), { idempotency_key: idempotencyKey }, auth)).data;
			} catch (err) {
				handleAxiosError(err, "resubscribe");
			}
		},
		async revertScheduledChange(idempotencyKey) {
			const auth = await requestAuth();
			try {
				return (await client.post(resolveUrl("/billing/subscription/revert-scheduled-change"), { idempotency_key: idempotencyKey }, auth)).data;
			} catch (err) {
				handleAxiosError(err, "revertScheduledChange");
			}
		},
		async getPaymentPortalUrl(returnUrl, flowType) {
			const auth = await requestAuth();
			try {
				return (await client.post(resolveUrl("/billing/payment-portal"), {
					return_url: returnUrl,
					flow_type: flowType
				}, {
					...auth,
					timeout: 3e4
				})).data;
			} catch (err) {
				handleAxiosError(err, "getPaymentPortalUrl");
			}
		},
		async createTopup(amountCents, idempotencyKey) {
			const auth = await requestAuth();
			try {
				trackBillingEvent({
					operation: "topup",
					stage: "request_sent",
					outcome: "pending"
				});
				const response = await client.post(resolveUrl("/billing/topup"), {
					amount_cents: amountCents,
					idempotency_key: idempotencyKey
				}, auth);
				trackBillingEvent({
					operation: "topup",
					stage: "checkout_received",
					outcome: "pending",
					billing_op_id: response.data.billing_op_id,
					checkout_status: response.data.status
				});
				return response.data;
			} catch (err) {
				handleAxiosError(err, "createTopup");
			}
		},
		async createTopupCheckout(amountCents, returnUrl, signal, autoTopUp) {
			const auth = await requestAuth();
			throwIfSignalAborted(signal);
			try {
				return (await client.post(resolveUrl("/billing/topup/checkout"), {
					amount_cents: amountCents,
					return_url: returnUrl,
					idempotency_key: crypto.randomUUID(),
					...autoTopUp === void 0 ? {} : { auto_top_up: autoTopUp }
				}, {
					...auth,
					signal
				})).data;
			} catch (err) {
				handleAxiosError(err, "createTopupCheckout");
			}
		},
		async createTopupPurchase(amountCents, signal, autoTopUp) {
			const auth = await requestAuth();
			throwIfSignalAborted(signal);
			try {
				return (await client.post(resolveUrl("/billing/topup/purchases"), {
					amount_cents: amountCents,
					...autoTopUp === void 0 ? {} : { auto_top_up: autoTopUp }
				}, {
					...auth,
					signal
				})).data;
			} catch (err) {
				handleAxiosError(err, "createTopupPurchase");
			}
		},
		async quoteTopup(amountCents, signal) {
			const auth = await requestAuth();
			try {
				return (await client.post(resolveUrl("/billing/topup/quote"), { amount_cents: amountCents }, {
					...auth,
					signal
				})).data;
			} catch (err) {
				handleAxiosError(err, "quoteTopup");
			}
		},
		async listTopupCheckouts() {
			const auth = await requestAuth();
			try {
				return (await client.get(resolveUrl("/billing/topup/checkouts"), {
					...auth,
					timeout: 1e4
				})).data;
			} catch (err) {
				handleAxiosError(err, "listTopupCheckouts");
			}
		},
		async getTopupCheckout(sessionId, signal) {
			const auth = await requestAuth();
			throwIfSignalAborted(signal);
			try {
				return (await client.get(resolveUrl(`/billing/topup/checkouts/${encodeURIComponent(sessionId)}`), {
					...auth,
					timeout: 1e4,
					signal
				})).data;
			} catch (err) {
				handleAxiosError(err, "getTopupCheckout");
			}
		},
		async getBillingEvents(params) {
			const auth = await requestAuth();
			try {
				return (await client.get(resolveUrl("/billing/events"), {
					...auth,
					params
				})).data;
			} catch (err) {
				handleAxiosError(err, "getBillingEvents");
			}
		},
		async getBillingOpStatus(opId) {
			const auth = await requestAuth();
			try {
				return (await client.get(resolveUrl(`/billing/ops/${encodeURIComponent(opId)}`), {
					...auth,
					timeout: 3e4
				})).data;
			} catch (err) {
				handleAxiosError(err, "getBillingOpStatus");
			}
		}
	};
}
// src/platform/billing/api/billingApi.ts
var billingApi = createBillingApi({
	client: ingestApiClient,
	requestAuth,
	resolveUrl: ingestApiUrl,
	handleError: handleAxiosError,
	trackBillingEvent: (event) => useTelemetry()?.trackBillingEvent(event)
});
// src/platform/billing/composables/readOnRail.ts
/**
* A read on the SDK rail, in the shape the legacy path throws in: the HTTP
* status rides along when the failure came from a response, so a caller that
* treats a 401 or 403 as a denial reads it the same on either rail.
* `operation` names the legacy method the read replaces, so both rails share
* one Sentry group per endpoint.
* `SUPERSEDED` is not a failure: the scope moved on under the read, so there
* is nothing to publish and nothing to report, the same outcome as a stale
* legacy read.
*/
async function readOnRail(read, operation) {
	const result = await read();
	if (result.status === "ok") return result.value;
	if (result.code === "SUPERSEDED") return void 0;
	throw new WorkspaceApiError(result.code, result.httpStatus, result.code, void 0, operation);
}
// src/platform/billing/composables/sessionEndedReporting.ts
/** Returns Sentry routing options for an authentication-denied billing read. */
function sessionEndedReporting(error) {
	return error instanceof WorkspaceApiError && (error.status === 401 || error.code === "NOT_AUTHENTICATED") ? { sentryMode: "never" } : {};
}
// src/platform/billing/composables/useBillingReadRail.ts
var useBillingSdkStore;
/** Called by `billingSdkStore` when it loads; the readers it imports reach it through here. */
function provideBillingSdkStore(useStore) {
	useBillingSdkStore = useStore;
}
/** The rail the billing reads are served on, read once per fetch. Null is the legacy client. */
function useBillingReadRail() {
	const { flags } = useFeatureFlags();
	return flags.billingSdkRailEnabled ? useBillingSdkStore() : null;
}
// src/platform/serverFacts/serverFact.ts
/**
* The only constructor. Call it where a response is decoded or in a local
* provider for a non-cloud build, never at a gate.
*/
function receiveServerFact(_field, value) {
	return value;
}
/** Local transient UI state may withhold a fact, never grant it. */
function narrowServerFact(fact, localAllows) {
	return localAllows ? fact : false;
}
// src/platform/billing/telemetry/workspaceTelemetryContext.ts
var reportedScopeMismatches = /* @__PURE__ */ new Set();
/** Undefined until a workspace is selected. Reactive when read in an effect. */
function getWorkspaceTelemetryContext() {
	const workspace = useWorkspaceIdentity().activeWorkspace;
	if (!workspace) return void 0;
	return {
		workspace_id: workspace.id,
		workspace_type: workspace.type,
		workspace_role: workspace.role,
		workspace_tier: useWorkspaceBillingStateStore().activeSummary?.subscriptionTier ?? null,
		auth_rail: webSessionUser.value ? "web_session" : "token"
	};
}
function syncWorkspaceTelemetryContext() {
	watch(getWorkspaceTelemetryContext, (context) => useTelemetry()?.setWorkspaceContext(context), { immediate: true });
	onScopeDispose(() => useTelemetry()?.setWorkspaceContext(void 0));
}
function reportWorkspaceScopeMismatch(requestedWorkspaceId, resolvedWorkspaceId) {
	const context = getWorkspaceTelemetryContext();
	if (context?.workspace_id !== requestedWorkspaceId) return;
	const key = JSON.stringify([requestedWorkspaceId, resolvedWorkspaceId]);
	if (reportedScopeMismatches.has(key)) return;
	reportedScopeMismatches.add(key);
	const resolved = useWorkspaceIdentity().workspaces.find((workspace) => workspace.id === resolvedWorkspaceId);
	useTelemetry()?.trackWorkspaceScopeMismatch({
		...context,
		resolved_workspace_id: resolvedWorkspaceId,
		resolved_workspace_type: resolved?.type ?? "unknown"
	});
}
// src/platform/billing/composables/useBillingCapabilities.ts
var MIN_REFRESH_DELAY_MS = 5e3;
var MAX_REFRESH_DELAY_MS = 36e5;
var FALLBACK_REFRESH_DELAY_MS = 6e4;
var MAX_RETRY_DELAY_MS = 3e5;
/**
* The read itself, on whichever rail the tab is on. A revalidation already
* knows the snapshot is stale — a mutation or the expiry timer said so — so it
* bypasses the SDK's cache; the first read for a scope takes what the SDK
* already holds, which is what the shared top-up flow read.
*/
function readCapabilitiesResponse(signal, revalidating) {
	const rail = useBillingReadRail();
	if (rail === null) return billingApi.getBillingCapabilities(signal);
	return readOnRail(() => rail.readCapabilities({
		signal,
		forceRefresh: revalidating
	}), "getBillingCapabilities");
}
function isUnansweredRead(error) {
	return error instanceof WorkspaceApiError && error.status === void 0 && (error.code === void 0 || error.code === "REQUEST_FAILED");
}
function useBillingCapabilitiesInternal() {
	const authStore = useAuthStore();
	const webSession = useCloudWebSessionStore();
	const { flags } = useFeatureFlags();
	function lapseRecoveryEnabled() {
		return flags.webSessionLapseRecoveryEnabled;
	}
	const apiKeyAuthStore = useApiKeyAuthStore();
	const workspaceStore = useWorkspaceIdentity();
	const actorId = computed(() => authStore.userId ?? apiKeyAuthStore.currentUser?.id);
	const readState = shallowRef({ status: "idle" });
	let initialized = false;
	let latestRequestId = 0;
	let activeRequest = null;
	let refreshTimer = null;
	let readFailures = 0;
	let invalidatedRequestId = 0;
	const resolvedResponse = computed(() => {
		const userId = actorId.value;
		const workspaceId = workspaceStore.activeWorkspaceId;
		const state = readState.value;
		if (!userId || !workspaceId || state.status !== "resolved" || state.authUid !== userId || state.workspaceId !== workspaceId || state.response.resolved_for.workspace_id !== workspaceId) return null;
		return state.response;
	});
	const capabilities = computed(() => resolvedResponse.value?.capabilities ?? null);
	const hasResolvedCapabilities = computed(() => capabilities.value !== null);
	const canTopUp = computed(() => capabilities.value?.can_top_up ?? false);
	const topUpDenial = computed(() => parseBillingTopUpDenial(resolvedResponse.value?.denied_reasons?.can_top_up));
	const canManageBilling = computed(() => receiveServerFact("can_manage_billing", capabilities.value?.can_manage_billing ?? false));
	const canSubscribeSelfServe = computed(() => capabilities.value?.can_subscribe_self_serve ?? false);
	const canOpenPlans = computed(() => receiveServerFact("can_open_plans", capabilities.value?.can_open_plans ?? false));
	const openPlansDenial = computed(() => receiveServerFact("denied_reasons.can_open_plans", resolvedResponse.value?.denied_reasons?.can_open_plans));
	const canCancel = computed(() => capabilities.value?.can_cancel ?? false);
	const canReactivate = computed(() => capabilities.value?.can_reactivate ?? false);
	const canRevertScheduledChange = computed(() => receiveServerFact("can_revert_scheduled_change", capabilities.value?.can_revert_scheduled_change ?? false));
	const canChangeSeats = computed(() => capabilities.value?.can_change_seats ?? false);
	const canManageMembers = computed(() => receiveServerFact("can_manage_members", capabilities.value?.can_manage_members ?? false));
	const canInviteMembers = computed(() => receiveServerFact("can_invite_members", capabilities.value?.can_invite_members ?? false));
	const canDeleteWorkspace = computed(() => receiveServerFact("can_delete_workspace", capabilities.value?.can_delete_workspace ?? false));
	const deleteWorkspaceDenial = computed(() => resolvedResponse.value?.denied_reasons?.can_delete_workspace);
	const canEditWorkspace = computed(() => receiveServerFact("can_edit_workspace", capabilities.value?.can_edit_workspace ?? false));
	const canLeaveWorkspace = computed(() => receiveServerFact("can_leave_workspace", capabilities.value?.can_leave_workspace ?? false));
	const leaveWorkspaceDenial = computed(() => resolvedResponse.value?.denied_reasons?.can_leave_workspace);
	const canManageSubscription = computed(() => receiveServerFact("can_manage_subscription", capabilities.value?.can_manage_subscription ?? false));
	const canDowngradeToPersonal = computed(() => capabilities.value?.can_downgrade_to_personal ?? false);
	const canManageAutoTopUp = computed(() => receiveServerFact("can_manage_auto_top_up", capabilities.value?.can_manage_auto_top_up ?? false));
	const canViewAutoTopUpCard = computed(() => receiveServerFact("can_view_auto_top_up", capabilities.value?.can_view_auto_top_up ?? false));
	const canViewAutoTopUpMemberNotice = computed(() => receiveServerFact("can_view_auto_top_up_member_notice", capabilities.value?.can_view_auto_top_up_member_notice ?? false));
	const autoTopUpEnabled = computed(() => receiveServerFact("auto_top_up_enabled", resolvedResponse.value?.auto_top_up_enabled ?? false));
	const autoTopUpSetup = computed(() => resolvedResponse.value?.auto_top_up_setup ?? null);
	const autoTopUpMemberView = computed(() => receiveServerFact("auto_top_up_member_view", resolvedResponse.value?.auto_top_up_member_view ?? null));
	const canSetBudgets = computed(() => receiveServerFact("can_set_budgets", capabilities.value?.can_set_budgets ?? false));
	const canRunWorkflows = computed(() => capabilities.value?.can_run_workflows ?? false);
	const planKind = computed(() => receiveServerFact("plan_kind", resolvedResponse.value?.plan_kind ?? null));
	const paymentRecoveryAvailable = computed(() => receiveServerFact("payment_recovery_available", resolvedResponse.value?.payment_recovery_available ?? false));
	const hasParkedBillingOperation = computed(() => receiveServerFact("has_parked_billing_operation", resolvedResponse.value?.has_parked_billing_operation === true));
	const billingNoticeAudience = computed(() => receiveServerFact("billing_notice_audience", resolvedResponse.value?.billing_notice_audience ?? null));
	const endingNoticeStartsAt = computed(() => receiveServerFact("ending_notice_starts_at", resolvedResponse.value?.ending_notice_starts_at ?? null));
	const runWorkflowsDenial = computed(() => receiveServerFact("denied_reasons.can_run_workflows", resolvedResponse.value?.denied_reasons?.can_run_workflows));
	const runDeniedPaymentPastDue = computed(() => runWorkflowsDenial.value === "payment_past_due");
	const isReady = computed(() => {
		const state = readState.value;
		if (state.status === "idle" || state.status === "pending") return false;
		return state.authUid === actorId.value && state.workspaceId === workspaceStore.activeWorkspaceId;
	});
	const snapshotAuthoritative = computed(() => {
		const state = readState.value;
		if (state.status !== "resolved" && state.status !== "denied") return false;
		return state.authUid === actorId.value && state.workspaceId === workspaceStore.activeWorkspaceId;
	});
	function trackCapabilityReadFailed() {
		useTelemetry()?.trackBillingEvent({
			operation: "capability_read",
			stage: "failed",
			outcome: "failure"
		});
	}
	function clearRefreshTimer() {
		if (refreshTimer === null) return;
		clearTimeout(refreshTimer);
		refreshTimer = null;
	}
	function scheduledRefreshAt(state) {
		if (state.status === "resolved") return state.refreshAt;
		return state.status === "unavailable" ? state.retryAt : null;
	}
	/** Requires `readFailures` to already count this failure. */
	function unavailableState(authUid, workspaceId) {
		const delay = Math.min(FALLBACK_REFRESH_DELAY_MS * 2 ** (readFailures - 1), MAX_RETRY_DELAY_MS);
		return {
			status: "unavailable",
			authUid,
			workspaceId,
			retryAt: Date.now() + delay / 2 + Math.random() * (delay / 2)
		};
	}
	function nextRefreshAt(response) {
		const now = Date.now();
		const remaining = Date.parse(response.expires_at) - now;
		if (remaining >= MIN_REFRESH_DELAY_MS) return now + Math.min(remaining, MAX_REFRESH_DELAY_MS);
		return now + FALLBACK_REFRESH_DELAY_MS;
	}
	function scheduleRefresh() {
		clearRefreshTimer();
		const refreshAt = scheduledRefreshAt(readState.value);
		if (refreshAt === null) return;
		if (defaultDocument?.visibilityState === "hidden") return;
		const delay = Math.max(0, refreshAt - Date.now());
		refreshTimer = setTimeout(() => {
			refreshTimer = null;
			fetchCapabilities();
		}, delay);
	}
	useEventListener(defaultDocument, "visibilitychange", () => {
		if (defaultDocument?.visibilityState === "hidden") {
			clearRefreshTimer();
			return;
		}
		const refreshAt = scheduledRefreshAt(readState.value);
		if (refreshAt === null) return;
		if (refreshAt <= Date.now()) fetchCapabilities();
		else scheduleRefresh();
	});
	const stopRevisionListener = onCapabilityRevision((revision) => {
		if (activeRequest) invalidatedRequestId = activeRequest.requestId;
		const state = readState.value;
		if (state.status !== "resolved" || state.response.revision === revision) return;
		fetchCapabilities();
	});
	let disposed = false;
	onScopeDispose(() => {
		disposed = true;
		clearRefreshTimer();
		stopRevisionListener();
	});
	/** Cancels the in-flight read and its timer, leaving the snapshot in place. */
	function cancelActiveRead() {
		clearRefreshTimer();
		latestRequestId++;
		activeRequest?.controller.abort();
		activeRequest = null;
	}
	function resetRead() {
		cancelActiveRead();
		readState.value = { status: "idle" };
	}
	async function fetchCapabilities(signal) {
		const userId = actorId.value;
		const workspaceId = workspaceStore.activeWorkspaceId;
		if (!userId || !workspaceId) {
			resetRead();
			return;
		}
		if (activeRequest?.authUid === userId && activeRequest.workspaceId === workspaceId && !activeRequest.controller.signal.aborted) return activeRequest.promise;
		const currentState = readState.value;
		const revalidating = (currentState.status === "resolved" || currentState.status === "unavailable") && currentState.authUid === userId && currentState.workspaceId === workspaceId;
		const priorSnapshot = revalidating && currentState.status === "resolved" ? currentState : null;
		if (revalidating) cancelActiveRead();
		else resetRead();
		const requestId = ++latestRequestId;
		const recoveryEnabledAtStart = lapseRecoveryEnabled();
		const controller = new AbortController();
		const abortRequest = () => controller.abort();
		if (signal?.aborted) controller.abort();
		else signal?.addEventListener("abort", abortRequest, { once: true });
		if (!revalidating) readState.value = {
			status: "pending",
			authUid: userId,
			workspaceId
		};
		const promise = (async () => {
			let refetchAfterSettle = false;
			try {
				const response = await readCapabilitiesResponse(controller.signal, revalidating);
				if (requestId !== latestRequestId || userId !== actorId.value || workspaceId !== workspaceStore.activeWorkspaceId) return;
				if (response === void 0) {
					readFailures++;
					readState.value = priorSnapshot ? {
						...priorSnapshot,
						refreshAt: Date.now() + FALLBACK_REFRESH_DELAY_MS
					} : unavailableState(userId, workspaceId);
					scheduleRefresh();
					return;
				}
				const resolvedForScope = response.resolved_for.workspace_id === workspaceId;
				if (resolvedForScope) {
					readFailures = 0;
					readState.value = {
						status: "resolved",
						authUid: userId,
						workspaceId,
						response,
						refreshAt: nextRefreshAt(response)
					};
				} else {
					trackCapabilityReadFailed();
					readFailures++;
					readState.value = unavailableState(userId, workspaceId);
					reportWorkspaceScopeMismatch(workspaceId, response.resolved_for.workspace_id);
				}
				scheduleRefresh();
				refetchAfterSettle = resolvedForScope && invalidatedRequestId === requestId;
			} catch (error) {
				if (requestId !== latestRequestId || userId !== actorId.value || workspaceId !== workspaceStore.activeWorkspaceId) return;
				if (controller.signal.aborted) {
					if (!revalidating) readState.value = { status: "idle" };
					return;
				}
				const denied = error instanceof WorkspaceApiError && (error.status === 401 || error.status === 403) || error instanceof Error && error.name === "AuthStoreError";
				const sessionLapsed = error instanceof WorkspaceApiError && error.status === 401;
				if (!denied) trackCapabilityReadFailed();
				const firstFailure = readFailures === 0;
				if (!denied) readFailures++;
				if (priorSnapshot && !denied) readState.value = {
					...priorSnapshot,
					refreshAt: Date.now() + FALLBACK_REFRESH_DELAY_MS
				};
				else readState.value = denied ? {
					status: "denied",
					authUid: userId,
					workspaceId,
					sessionLapsed
				} : unavailableState(userId, workspaceId);
				scheduleRefresh();
				refetchAfterSettle = sessionLapsed && !recoveryEnabledAtStart && lapseRecoveryEnabled() && webSession.state.phase === "signed_in";
				if (!denied && !firstFailure) return;
				reportError(error, {
					surface: "workspace",
					errorType: "billing_capabilities_read_failure",
					level: "warning",
					sentryMode: isUnansweredRead(error) ? "never" : "always",
					tags: {
						status: error instanceof WorkspaceApiError ? error.status ?? "unknown" : "unknown",
						outcome: denied ? "denied" : "unavailable"
					},
					...sessionEndedReporting(error)
				});
			} finally {
				signal?.removeEventListener("abort", abortRequest);
				if (activeRequest?.requestId === requestId) {
					activeRequest = null;
					if (refetchAfterSettle && !disposed) fetchCapabilities();
				}
			}
		})();
		activeRequest = {
			requestId,
			authUid: userId,
			workspaceId,
			controller,
			promise
		};
		return promise;
	}
	async function initialize(signal) {
		initialized = true;
		do
			await fetchCapabilities(signal);
		while (!signal?.aborted && !!actorId.value && !!workspaceStore.activeWorkspaceId && !isReady.value);
	}
	async function refresh() {
		const requestIdAtCall = latestRequestId;
		await initialize();
		if (!localBillingWebEnabled.value || disposed) return;
		if (latestRequestId === requestIdAtCall) await initialize();
		else await activeRequest?.promise;
	}
	watch([
		() => actorId.value,
		() => workspaceStore.activeWorkspaceId,
		() => workspaceStore.activeWorkspace?.role
	], () => {
		readFailures = 0;
		resetRead();
		if (initialized) fetchCapabilities();
	});
	watch([() => webSession.state, lapseRecoveryEnabled], ([state, recoveryEnabled]) => {
		const read = readState.value;
		if (state.phase === "signed_in" && read.status === "denied" && read.sessionLapsed && recoveryEnabled) fetchCapabilities();
	});
	return {
		canTopUp,
		topUpDenial,
		canManageBilling,
		canSubscribeSelfServe,
		canOpenPlans,
		openPlansDenial,
		canCancel,
		canReactivate,
		canRevertScheduledChange,
		canChangeSeats,
		canInviteMembers,
		canManageMembers,
		canDeleteWorkspace,
		deleteWorkspaceDenial,
		canEditWorkspace,
		canLeaveWorkspace,
		leaveWorkspaceDenial,
		canManageSubscription,
		canDowngradeToPersonal,
		canManageAutoTopUp,
		canViewAutoTopUpCard,
		canViewAutoTopUpMemberNotice,
		autoTopUpEnabled,
		autoTopUpSetup,
		autoTopUpMemberView,
		canSetBudgets,
		canRunWorkflows,
		planKind,
		paymentRecoveryAvailable,
		runWorkflowsDenial,
		hasParkedBillingOperation,
		billingNoticeAudience,
		endingNoticeStartsAt,
		runDeniedPaymentPastDue,
		isReady,
		hasResolvedCapabilities,
		snapshotAuthoritative,
		initialize,
		refresh
	};
}
var useBillingCapabilities = createSharedComposable(useBillingCapabilitiesInternal);
export { provideBillingSdkStore as a, readOnRail as c, narrowServerFact as i, billingApi as l, getWorkspaceTelemetryContext as n, useBillingReadRail as o, syncWorkspaceTelemetryContext as r, sessionEndedReporting as s, useBillingCapabilities as t };
