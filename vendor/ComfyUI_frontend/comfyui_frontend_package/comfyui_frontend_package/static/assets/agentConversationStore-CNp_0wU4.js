import "./rolldown-runtime-BRpiWFbD.js";
import { Vr as createEventHook } from "./vendor-reka-ui-CdjMsLQH.js";
import { t as isEqual } from "./isEqual-7EiYd8jm.js";
import { Bt as shallowRef, Lt as ref, P as computed, Rt as shallowReactive, St as watch, d as defineStore } from "./vendor-vue-core-xxWoVcO6.js";
import { t as useWorkflowStore } from "./workflowStore-m2IvrHtU.js";
import { _ as zPersistedThinkingEntry, i as toTurnId, t as RENDERED_ASK_KINDS, v as zPersistedToolCallSummary } from "./agentApiSchema-D4Sl1d4K.js";
import { O as zAgentRunApprovalContext, S as zAgentPausedContext, d as zAgentDeleteApprovalContext } from "./requestTimeout-GIQqyddr.js";
import { Xr as uniqBy } from "./litegraph-CwPlehmj.js";
import { s as microUsdToCredits } from "./creditsUtil-j6J0cDdw.js";
import { C as isValidUuid } from "./formatUtil-CVVfOH6u.js";
import { i as reportError } from "./reportError-CUQVjaiG.js";
// src/workbench/extensions/agent/utils/promptReferenceParts.ts
function promptReferenceParts(text, workflows, skill) {
	const references = workflows.map((reference) => ({
		type: "workflow",
		reference
	}));
	if (skill) references.splice(skill.workflowIndex ?? workflows.length, 0, {
		type: "skill",
		reference: skill
	});
	references.sort((a, b) => a.reference.textOffset - b.reference.textOffset);
	const parts = [];
	let offset = 0;
	for (const item of references) {
		const next = Math.max(offset, Math.min(text.length, item.reference.textOffset));
		if (next > offset) parts.push({
			type: "text",
			text: text.slice(offset, next)
		});
		parts.push(item);
		offset = next;
	}
	if (offset < text.length) parts.push({
		type: "text",
		text: text.slice(offset)
	});
	return parts;
}
// src/platform/skills/types.ts
/** `maxLength` from the spec, counted in code points as JSON Schema defines it. */
var MAX_DESCRIPTION_CODE_POINTS = 1024;
/** All-dot names are excluded because clients normalize `.` and `..` paths. */
var PACK_NAME_PATTERN = /^[A-Za-z0-9._-]*[A-Za-z0-9_-][A-Za-z0-9._-]*$/;
/** Only always-on built-ins are reserved; on-demand built-ins are shadowable. */
var RESERVED_PACK_NAMES = [
	"building",
	"comfy-cloud",
	"canvas-tabs"
];
var CONTROL_CHARACTERS = /[\p{Cc}\u2028\u2029]/u;
function utf8ByteLength(value) {
	return new TextEncoder().encode(value).length;
}
function codePointLength(value) {
	return Array.from(value).length;
}
/** Description + body, the unit the per-user total-bytes budget is counted in. */
function packByteSize(pack) {
	return utf8ByteLength(pack.description) + utf8ByteLength(pack.body);
}
// src/workbench/extensions/agent/utils/skillReferenceText.ts
var LONE_SURROGATE = /[\uD800-\uDBFF](?![\uDC00-\uDFFF])|(?<![\uD800-\uDBFF])[\uDC00-\uDFFF]/g;
function serializeSkillReference(skill) {
	const wellFormed = skill.description.replace(LONE_SURROGATE, "�");
	const description = encodeURIComponent(wellFormed).replaceAll("(", "%28").replaceAll(")", "%29");
	return `[Use the saved skill /${skill.name}](skill://${skill.name}?description=${description})`;
}
function parseSkillReferenceText(content, workflowReferences = []) {
	for (const match of content.matchAll(/(\[Use the saved skill \/([A-Za-z0-9._-]+)\]\(skill:\/\/\2\?description=([^\s)&]*))(?:&id=[A-Za-z0-9_-]{1,128})?\)/g)) {
		const [, canonical, name] = match;
		if (name.length > 64 || !PACK_NAME_PATTERN.test(name)) continue;
		let description;
		try {
			description = decodeURIComponent(match[3]);
		} catch {
			continue;
		}
		if (codePointLength(description) > 1024) continue;
		if (serializeSkillReference({
			name,
			description
		}) !== `${canonical})`) continue;
		const start = match.index;
		const end = start + match[0].length;
		return {
			text: content.slice(0, start) + content.slice(end),
			workflowReferences: workflowReferences.map((reference) => ({
				...reference,
				textOffset: reference.textOffset <= start ? reference.textOffset : Math.max(start, reference.textOffset - match[0].length)
			})),
			skillReference: {
				name,
				description,
				textOffset: start,
				workflowIndex: workflowReferences.filter((reference) => reference.textOffset <= start).length
			}
		};
	}
	return {
		text: content,
		workflowReferences
	};
}
// src/workbench/extensions/agent/utils/workflowReferenceParts.ts
function workflowReferenceParts(text, references) {
	return promptReferenceParts(text, references).filter((part) => part.type !== "skill");
}
// src/workbench/extensions/agent/utils/workflowReferenceText.ts
function workflowReferenceUrl(id) {
	return `workflow://${encodeURIComponent(id).replaceAll("(", "%28").replaceAll(")", "%29")}`;
}
function serializeWorkflowReferences(text, references) {
	return workflowReferenceParts(text, references).map((part) => {
		if (part.type === "text") return part.text;
		return `[${part.reference.name.replace(/[\\[\]]/g, "\\$&")}](${workflowReferenceUrl(part.reference.id)})`;
	}).join("");
}
function parseWorkflowReferences(content, references) {
	const remaining = new Map(references.map((reference) => [workflowReferenceUrl(reference.id), {
		...reference,
		textOffset: 0
	}]));
	const positioned = [];
	let text = "";
	let offset = 0;
	for (const match of content.matchAll(/\[((?:\\.|[^\]\\])*)\]\((workflow:\/\/[^\s)]+)\)/g)) {
		const reference = remaining.get(match[2]);
		if (!reference) continue;
		text += content.slice(offset, match.index);
		positioned.push({
			...reference,
			name: match[1].replace(/\\([\\[\]])/g, "$1"),
			textOffset: text.length
		});
		remaining.delete(match[2]);
		offset = match.index + match[0].length;
	}
	return {
		text: text + content.slice(offset),
		references: [...remaining.values(), ...positioned]
	};
}
function normalizePersistedTurnText(text, workflowReferences) {
	if (workflowReferences.length === 0) return text;
	return parseWorkflowReferences(text, workflowReferences.map(({ id, name, unavailable }) => ({
		id,
		name,
		unavailable
	}))).text;
}
function matchesHydratedUserTurn(expected, turn) {
	if (normalizePersistedTurnText(turn.text, expected.workflowReferences) !== expected.text) return false;
	if (turn.skillName !== expected.skillName) return false;
	if (expected.text || expected.skillName) return true;
	const expectedCount = expected.attachmentCount ?? 0;
	return expectedCount > 0 && (turn.attachmentCount ?? 0) === expectedCount;
}
// src/workbench/extensions/agent/crdt/lifecycleTiming.ts
var SUBSCRIBE_ACK_TIMEOUT_MS = 15e3;
var STALE_AFTER_MS = 3e4;
var SUBSCRIBE_CATCHUP_GRACE_MS = 2e3;
// src/workbench/extensions/agent/services/agent/agentMessageParts.ts
function isUnconfirmedCanvasWrite(part) {
	return part.ok !== false && part.canvasConfirmed === false;
}
var UNANSWERED_SCORE = {
	retired: 0,
	unconfirmed: 1,
	closed: 2
};
function resolutionScore(resolution) {
	if (resolution.status !== "answered") return UNANSWERED_SCORE[resolution.status];
	return resolution.selected.length > 0 || resolution.otherText !== void 0 ? 3 : 2;
}
function settleResolution(shown, next) {
	return shown === void 0 || resolutionScore(next) > resolutionScore(shown) ? next : shown;
}
function toAskResolution({ status, selected, other_text: otherText }) {
	if (status === void 0) return { status: "retired" };
	if (status !== "answered") return { status: "closed" };
	return otherText ? {
		status: "answered",
		selected: selected ?? [],
		otherText
	} : {
		status: "answered",
		selected: selected ?? []
	};
}
var NO_FUNDS_PAUSE_REASON = "no_funds";
function isAskPart(part) {
	return part.type === "runApproval" || part.type === "askUser" || part.type === "deleteApproval" || part.type === "paused";
}
function isPendingAskPart(part) {
	return part.type === "runApproval" || part.type === "paused" || isAskPart(part) && part.resolution === void 0;
}
function isOpenAskPart(part) {
	return isPendingAskPart(part) || part.type === "askUnavailable";
}
/** A part that tells the user, inline in the transcript, that credits ran out. */
function isCreditsStopPart(part) {
	return part.type === "paywall" || part.type === "paused" && part.reason === "no_funds";
}
function askIdOf(part) {
	return "askId" in part ? part.askId : void 0;
}
var ASK_KIND_BY_PART_TYPE = {
	runApproval: "run_approval",
	askUser: "ask_user",
	deleteApproval: "delete_approval",
	paused: "paused"
};
/** The wire kind of the ask card with this id, if one is among the parts. */
function askKindOf(parts, askId) {
	const part = parts.find((candidate) => isAskPart(candidate) && candidate.askId === askId);
	return part && ASK_KIND_BY_PART_TYPE[part.type];
}
function askMinSelectionsOf(parts, askId) {
	const part = parts.find((candidate) => isAskPart(candidate) && candidate.askId === askId);
	if (!part) return void 0;
	return part.type === "askUser" ? part.minSelections : 1;
}
function retireAskParts(parts, askId, resolution) {
	const next = parts.flatMap((part) => {
		if (askIdOf(part) !== askId) return [part];
		if (part.type === "paused") return resolution.status === "unconfirmed" ? [part] : [];
		if (!isAskPart(part) || part.type === "runApproval") return [];
		const settled = settleResolution(part.resolution, resolution);
		return [settled === part.resolution ? part : {
			...part,
			resolution: settled
		}];
	});
	return next.length === parts.length && next.every((part, index) => part === parts[index]) ? parts : next;
}
function retireKnownAskParts(parts, resolutions) {
	if (resolutions.size === 0) return parts;
	const next = parts.flatMap((part) => {
		const askId = askIdOf(part);
		if (askId === void 0) return [part];
		const resolution = resolutions.get(askId);
		return resolution === void 0 ? [part] : retireAskParts([part], askId, resolution);
	});
	return next.length === parts.length && next.every((part, index) => part === parts[index]) ? parts : next;
}
var ASK_LIMITS = {
	options: 50,
	prompt: 2e3,
	label: 200,
	description: 500
};
function clip(text, max) {
	return text.length > max ? `${text.slice(0, max - 1)}\u2026` : text;
}
function toAskUserOptions(options) {
	return uniqBy(options, ({ id }) => id).slice(0, ASK_LIMITS.options).map(({ id, label, description }) => ({
		id,
		label: clip(label, ASK_LIMITS.label),
		description: clip(description?.trim() ?? "", ASK_LIMITS.description) || void 0
	}));
}
function choosableCount({ options, allowOther }) {
	return options.length + (allowOther ? 1 : 0);
}
function toAskUserPart(ask) {
	const options = toAskUserOptions(ask.options);
	const choosable = choosableCount({
		options,
		allowOther: ask.allow_other
	});
	const maxSelections = Math.min(ask.max_selections, choosable);
	if (maxSelections < 1 || ask.min_selections > maxSelections) return void 0;
	return {
		type: "askUser",
		askId: ask.ask_id,
		prompt: clip(ask.prompt, ASK_LIMITS.prompt),
		options,
		minSelections: Math.max(0, ask.min_selections),
		maxSelections,
		allowOther: ask.allow_other
	};
}
function toDeleteTargets(context) {
	const parsed = zAgentDeleteApprovalContext.safeParse(context);
	if (!parsed.success) return void 0;
	const { nodes, hidden_node_count: hiddenNodeCount = 0 } = parsed.data;
	if (nodes.some(({ id }) => id.trim() === "")) return void 0;
	return {
		nodes: uniqBy(nodes, ({ id }) => id).map(({ id, title, type }) => {
			const name = title?.trim() || type?.trim();
			return {
				id,
				name: name ? clip(name, ASK_LIMITS.label) : void 0
			};
		}),
		hiddenNodeCount
	};
}
function toDeleteApprovalPart(ask) {
	const offersDeleteOrKeep = isEqual(ask.options.map(({ id }) => id).sort(), ["delete", "keep"]) && ask.min_selections === 1 && ask.max_selections === 1 && !ask.allow_other;
	const targets = toDeleteTargets(ask.context);
	if (!offersDeleteOrKeep || !targets) return void 0;
	return {
		type: "deleteApproval",
		askId: ask.ask_id,
		prompt: clip(ask.prompt, ASK_LIMITS.prompt),
		...targets
	};
}
function toPausedPart(ask) {
	const context = zAgentPausedContext.safeParse(ask.context).data;
	if (!context) return void 0;
	if (!(isEqual(ask.options.map(({ id }) => id), ["resume"]) && ask.min_selections <= 1 && ask.max_selections === 1 && !ask.allow_other)) return void 0;
	return {
		type: "paused",
		askId: ask.ask_id,
		prompt: clip(ask.prompt, ASK_LIMITS.prompt),
		message: clip(context.message, ASK_LIMITS.prompt),
		reason: context.reason,
		recheckAfterSeconds: Math.max(0, context.recheck_after_seconds)
	};
}
var ASK_PART_BUILDERS = {
	run_approval: (ask) => {
		const context = zAgentRunApprovalContext.safeParse(ask.context).data;
		return {
			type: "runApproval",
			askId: ask.ask_id,
			workflowId: context?.workflow_id || void 0,
			workflowName: context?.workflow_name || void 0
		};
	},
	ask_user: toAskUserPart,
	delete_approval: toDeleteApprovalPart,
	paused: toPausedPart
};
function isRenderedAskKind(kind) {
	return RENDERED_ASK_KINDS.some((rendered) => rendered === kind);
}
function expiresAtMsOf(ask) {
	if (ask.expires_at === void 0) return void 0;
	const expiresAtMs = Date.parse(ask.expires_at);
	return Number.isFinite(expiresAtMs) ? expiresAtMs : void 0;
}
function toAskPart(ask) {
	const part = isRenderedAskKind(ask.kind) ? ASK_PART_BUILDERS[ask.kind](ask) : void 0;
	const expiresAtMs = expiresAtMsOf(ask);
	return part && expiresAtMs !== void 0 ? {
		...part,
		expiresAtMs
	} : part;
}
/** The server's answer deadline for the ask with this id, if one is among the parts. */
function askExpiresAtMsOf(parts, askId) {
	return parts.find((candidate) => isAskPart(candidate) && candidate.askId === askId)?.expiresAtMs;
}
function toAskOrNoticePart(ask) {
	return toAskPart(ask) ?? {
		type: "askUnavailable",
		askId: ask.ask_id
	};
}
function creditsFromChargeMicroUsd(chargeMicroUsd) {
	if (typeof chargeMicroUsd !== "number" || !Number.isFinite(chargeMicroUsd) || chargeMicroUsd <= 0) return void 0;
	return microUsdToCredits(chargeMicroUsd);
}
function createAssistantMessage(id) {
	return {
		id,
		role: "assistant",
		parts: [],
		streaming: true,
		thinking: false
	};
}
function snapshotMessage(message) {
	return {
		...message,
		parts: message.parts.map((part) => ({ ...part }))
	};
}
// src/workbench/extensions/agent/services/agent/agentToolClassification.ts
var CANVAS_MUTATING_TOOLS = /* @__PURE__ */ new Set([
	"add_node",
	"delete_node",
	"set_widget",
	"connect",
	"disconnect",
	"clear_canvas",
	"apply_ops",
	"insert_workflow",
	"get_template",
	"generate_workflow",
	"define_subgraph"
]);
var CANVAS_CONTENT_TOOLS = /* @__PURE__ */ new Set([
	"add_node",
	"set_widget",
	"connect",
	"apply_ops",
	"insert_workflow",
	"get_template",
	"generate_workflow",
	"define_subgraph",
	"print_workflow"
]);
function toolCanMutateCanvas(name) {
	return CANVAS_MUTATING_TOOLS.has(name);
}
function toolCanClaimCanvasContent(name) {
	return CANVAS_CONTENT_TOOLS.has(name);
}
// src/workbench/extensions/agent/services/agent/agentWorkflowId.ts
function areAgentWorkflowIdsEquivalent(existingId, incomingId) {
	if (existingId === incomingId) return true;
	return isValidUuid(existingId) && isValidUuid(incomingId) && existingId.toLowerCase() === incomingId.toLowerCase();
}
function canonicalAgentWorkflowId(workflowId) {
	return isValidUuid(workflowId) ? workflowId.toLowerCase() : workflowId;
}
// src/workbench/extensions/agent/services/agent/undeliverableAskReporter.ts
var MAX_REPORTED_ASKS = 32;
/** One bounded, identity-aware telemetry path shared by store and transport. */
function createUndeliverableAskReporter() {
	const reportedAskIds = /* @__PURE__ */ new Set();
	return {
		report(data, reason, context = {}) {
			if (reportedAskIds.has(data.ask_id)) return;
			reportedAskIds.add(data.ask_id);
			if (reportedAskIds.size > MAX_REPORTED_ASKS) {
				const oldest = reportedAskIds.values().next().value;
				if (oldest !== void 0) reportedAskIds.delete(oldest);
			}
			reportError(/* @__PURE__ */ new Error(`agent approval ask could not be delivered (${reason})`), {
				surface: "agent",
				errorType: "failure_delivering_agent_approval_ask",
				level: "warning",
				tags: {
					reason,
					ask_kind: data.kind,
					has_active_turn: context.hasActiveTurn,
					background_turn_count: context.backgroundTurnCount
				},
				context: {
					threadId: data.thread_id,
					messageId: data.message_id,
					activeThreadId: context.activeThreadId,
					activeTurnId: context.activeTurnId
				}
			});
		},
		reset() {
			reportedAskIds.clear();
		}
	};
}
// src/workbench/extensions/agent/services/agent/agentEventTransport.ts
var MAX_OBSERVED_CANVAS_WORKFLOWS = 8;
var MAX_OBSERVED_CANVAS_OPS_PER_WORKFLOW = 512;
var TOOLS_THAT_KEEP_ANSWER_DRAFT = /* @__PURE__ */ new Set(["remember", "forget"]);
function updateSkill(part, skill) {
	if (skill) part.skill = skill;
}
function updateDownload(part, download) {
	if (download) part.download = download;
}
function createAgentEventTransport(message, emit, canvasConfirmation = () => "none", getCanvasSyncOutcomeCount = () => 0, reportUndeliverableAsk = createUndeliverableAskReporter().report, initialCanvasSyncOutcomeCount) {
	let openText = null;
	let draft = null;
	let answerToolRunning = false;
	let openThinking = null;
	let openThinkingStartedAt = 0;
	let thinkingDraft = null;
	const tools = new Map(message.parts.filter((part) => part.type === "tool").map((part) => [part.callId, part]));
	let settled = false;
	let lastTabTargetKey;
	const pendingCanvasSync = /* @__PURE__ */ new Map();
	const observedCanvasOps = /* @__PURE__ */ new Map();
	const canvasSyncOutcomeAtStart = initialCanvasSyncOutcomeCount ?? getCanvasSyncOutcomeCount();
	const canvasSyncBaseline = /* @__PURE__ */ new Map();
	function clearPendingCanvasSyncTimer(part) {
		const pending = pendingCanvasSync.get(part);
		if (pending !== void 0) clearTimeout(pending.timer);
		pendingCanvasSync.delete(part);
	}
	function observedCanvasOutcome(correlation) {
		return correlation === void 0 ? void 0 : true;
	}
	function settlePendingCanvasSync(part, { canvasConfirmed }) {
		clearPendingCanvasSyncTimer(part);
		part.state = "done";
		part.canvasConfirmed = canvasConfirmed;
	}
	function flushPendingCanvasSync() {
		if (pendingCanvasSync.size === 0) return;
		for (const part of pendingCanvasSync.keys()) settlePendingCanvasSync(part, { canvasConfirmed: false });
		emit(snapshotMessage(message));
	}
	function correlationFrom(data) {
		if (!data.workflow_id || !data.op_ids?.length) return void 0;
		return {
			workflowId: canonicalAgentWorkflowId(data.workflow_id),
			opIds: new Set(data.op_ids)
		};
	}
	function correlationObserved(correlation) {
		const observed = observedCanvasOps.get(correlation.workflowId);
		return observed !== void 0 && [...correlation.opIds].every((opId) => observed.has(opId));
	}
	function rememberCanvasEvidence(evidence) {
		const workflowId = canonicalAgentWorkflowId(evidence.workflowId);
		let observed = observedCanvasOps.get(workflowId);
		if (observed === void 0) {
			if (observedCanvasOps.size === MAX_OBSERVED_CANVAS_WORKFLOWS) observedCanvasOps.delete(observedCanvasOps.keys().next().value);
			observed = /* @__PURE__ */ new Set();
			observedCanvasOps.set(workflowId, observed);
		}
		for (const opId of evidence.opIds) {
			observed.delete(opId);
			observed.add(opId);
			if (observed.size > MAX_OBSERVED_CANVAS_OPS_PER_WORKFLOW) observed.delete(observed.values().next().value);
		}
	}
	function shouldSettlePendingCanvasSync(pending, evidence) {
		if (pending.correlation === void 0) return evidence === void 0 || evidence.isLive;
		return evidence !== void 0 && correlationObserved(pending.correlation);
	}
	function notifyCanvasCaughtUp(evidence) {
		if (evidence !== void 0) rememberCanvasEvidence(evidence);
		let changed = false;
		for (const [part, pending] of pendingCanvasSync) if (shouldSettlePendingCanvasSync(pending, evidence)) {
			settlePendingCanvasSync(part, { canvasConfirmed: observedCanvasOutcome(pending.correlation) });
			changed = true;
		}
		if (!changed) return;
		emit(snapshotMessage(message));
	}
	function hasPendingCanvasSync() {
		return pendingCanvasSync.size > 0;
	}
	function settleUnresolvedToolParts() {
		for (const part of message.parts) {
			if (part.type !== "tool" || part.state !== "streaming" || part.ok !== void 0) continue;
			part.state = "done";
		}
	}
	function dispose() {
		settled = true;
		flushPendingCanvasSync();
	}
	function canvasConfirmationFor(part, status, correlation) {
		if (status !== "success" || !toolCanMutateCanvas(part.name)) return "none";
		return canvasConfirmation(correlation?.workflowId);
	}
	function canvasWasObserved(correlation, baseline) {
		if (correlation !== void 0) return correlationObserved(correlation);
		return baseline !== void 0 && getCanvasSyncOutcomeCount() > baseline;
	}
	function resolveToolCallState(part, status, durationMs, data) {
		const approvalBlocked = status === "error" && part.name === "run" && data.error_code === "approval_required";
		if (approvalBlocked) part.runApprovalBlocked = true;
		if (part.state === "done" && part.ok === (status === "success")) return;
		part.runApprovalBlocked = approvalBlocked || void 0;
		part.ok = status === "success";
		part.durationMs = durationMs;
		clearPendingCanvasSyncTimer(part);
		const baseline = canvasSyncBaseline.get(part);
		canvasSyncBaseline.delete(part);
		const correlation = correlationFrom(data);
		const confirmation = canvasConfirmationFor(part, status, correlation);
		if (confirmation === "none") {
			part.state = "done";
			return;
		}
		if (confirmation === "unavailable") {
			settlePendingCanvasSync(part, { canvasConfirmed: false });
			return;
		}
		if (canvasWasObserved(correlation, baseline)) {
			settlePendingCanvasSync(part, { canvasConfirmed: observedCanvasOutcome(correlation) });
			return;
		}
		pendingCanvasSync.set(part, {
			correlation,
			timer: setTimeout(() => {
				settlePendingCanvasSync(part, { canvasConfirmed: false });
				emit(snapshotMessage(message));
			}, STALE_AFTER_MS)
		});
	}
	function handleToolCallEvent(data) {
		let part = tools.get(data.tool_call_id);
		if (!part) {
			part = {
				type: "tool",
				callId: data.tool_call_id,
				name: data.tool_name,
				state: "streaming",
				...data.status === "running" && { startedAtMs: Date.now() }
			};
			tools.set(data.tool_call_id, part);
			message.parts.push(part);
			canvasSyncBaseline.set(part, canvasSyncOutcomeAtStart);
		}
		part.name = data.tool_name;
		updateSkill(part, data.skill);
		updateDownload(part, data.download);
		if (data.status !== "running") resolveToolCallState(part, data.status, data.duration_ms, data);
	}
	function handleToolCallFrame(data) {
		if (TOOLS_THAT_KEEP_ANSWER_DRAFT.has(data.tool_name)) {
			answerToolRunning = data.status === "running";
			dropThinkingDraft();
		} else dropDrafts();
		closeOpenText();
		closeOpenThinking();
		message.thinking = false;
		message.thinkingText = void 0;
		handleToolCallEvent(data);
	}
	function handleActiveTabEvent(data) {
		const targetKey = `${data.workflow_id}\u0000${data.node_locator_id ?? ""}`;
		if (lastTabTargetKey === targetKey) return false;
		lastTabTargetKey = targetKey;
		dropThinkingDraft();
		closeOpenText();
		closeOpenThinking();
		message.thinking = false;
		message.thinkingText = void 0;
		message.parts.push({
			type: "tabLink",
			workflowId: data.workflow_id,
			locatorId: data.node_locator_id,
			name: data.name
		});
		return true;
	}
	function handleExtensionChangedEvent(data) {
		dropThinkingDraft();
		closeOpenText();
		closeOpenThinking();
		message.thinking = false;
		message.thinkingText = void 0;
		message.parts.push({
			type: "extensionChange",
			action: data.action,
			pack: data.pack,
			agentCreated: data.agent_created,
			restartRequired: data.restart_required
		});
	}
	function reportUnrenderedAsk(data) {
		reportUndeliverableAsk(data, data.kind === "unknown" ? "unknown-kind" : "unrendered-kind");
	}
	function handleAskEvent(data) {
		const shown = message.parts.find((part) => askIdOf(part) === data.ask_id);
		if (shown) {
			if (shown.type === "askUnavailable") reportUnrenderedAsk(data);
			return false;
		}
		const part = toAskOrNoticePart(data);
		if (part.type === "askUnavailable") reportUnrenderedAsk(data);
		if (!answerToolRunning) dropDraft();
		dropThinkingDraft();
		closeOpenText();
		closeOpenThinking();
		message.thinking = false;
		message.thinkingText = void 0;
		message.parts.push(part);
		return true;
	}
	function roundWasRestored(toolCallId) {
		if (!toolCallId) return false;
		return message.parts.some((part) => part.type === "thinking" && part.toolCallId === toolCallId);
	}
	function handleThinkingEvent(data) {
		if (roundWasRestored(data.tool_call_id)) {
			dropThinkingDraft();
			return;
		}
		closeOpenText();
		adoptThinkingDraft();
		message.thinking = true;
		(openThinking ?? openNewThinking()).text += data.delta;
		message.thinkingText = openThinking?.text;
	}
	function adoptThinkingDraft() {
		if (!thinkingDraft) return;
		thinkingDraft.text = "";
		thinkingDraft.state = "streaming";
		openThinking = thinkingDraft;
		thinkingDraft = null;
	}
	function handleThinkingDraftEvent(data) {
		if (!data.text) {
			if (thinkingDraft) dropThinkingDraft();
			return;
		}
		if (!thinkingDraft) {
			closeOpenText();
			closeOpenThinking();
			thinkingDraft = openNewThinking();
			keepAnswerDraftLast();
		}
		thinkingDraft.state = "streaming";
		openThinking = thinkingDraft;
		thinkingDraft.text = data.text;
		message.thinking = true;
		message.thinkingText = data.text;
	}
	function keepAnswerDraftLast() {
		if (!draft || message.parts.at(-1) === draft) return;
		const answer = draft;
		message.parts = [...message.parts.filter((part) => part !== answer), answer];
	}
	function dropThinkingDraft() {
		if (!thinkingDraft) return;
		const stale = thinkingDraft;
		if (openThinking === stale) openThinking = null;
		message.parts = message.parts.filter((part) => part !== stale);
		thinkingDraft = null;
		message.thinking = false;
		message.thinkingText = void 0;
	}
	function handleAskResolvedEvent(data) {
		const parts = retireAskParts(message.parts, data.ask_id, toAskResolution(data));
		if (parts === message.parts) return false;
		message.parts = parts;
		return true;
	}
	/** Applies one `agent_message_delta` frame: appends its delta to the open
	* text part, opening one first if none is open. */
	function handleMessageDeltaEvent(data) {
		dropDrafts();
		closeOpenThinking();
		message.thinking = false;
		message.thinkingText = void 0;
		(openText ?? openNewText()).text += data.delta;
	}
	function closeOpenText() {
		if (openText) {
			openText.state = "done";
			openText = null;
		}
	}
	function openNewText() {
		const part = {
			type: "text",
			text: "",
			state: "streaming"
		};
		message.parts.push(part);
		openText = part;
		return part;
	}
	function dropDraft() {
		if (!draft) return;
		const stale = draft;
		message.parts = message.parts.filter((part) => part !== stale);
		draft = null;
	}
	function dropDrafts() {
		dropDraft();
		dropThinkingDraft();
	}
	/** Applies one `agent_message_draft` frame: the whole reply so far replaces
	* the last draft, and an empty one withdraws it. */
	function handleMessageDraftEvent(data) {
		if (data.text) showDraft(data.text);
		else dropDraft();
	}
	function showDraft(text) {
		closeOpenThinking();
		message.thinking = false;
		message.thinkingText = void 0;
		if (!draft) {
			closeOpenText();
			draft = {
				type: "text",
				text: "",
				state: "streaming"
			};
			message.parts.push(draft);
		}
		draft.text = text;
	}
	function closeOpenThinking() {
		if (openThinking) {
			openThinking.state = "done";
			const durationMs = Date.now() - openThinkingStartedAt;
			if (durationMs > 0) openThinking.durationMs = durationMs;
			openThinking = null;
		}
	}
	function openNewThinking() {
		const part = {
			type: "thinking",
			text: "",
			state: "streaming"
		};
		message.parts.push(part);
		openThinking = part;
		openThinkingStartedAt = Date.now();
		return part;
	}
	function applyChatEvent(event) {
		switch (event.type) {
			case "agent_thinking":
				handleThinkingEvent(event.data);
				return true;
			case "agent_tool_call":
				handleToolCallFrame(event.data);
				return true;
			case "agent_active_tab": return handleActiveTabEvent(event.data);
			case "agent_ask": return handleAskEvent(event.data);
			case "agent_ask_resolved": return handleAskResolvedEvent(event.data);
			case "agent_message_delta":
				handleMessageDeltaEvent(event.data);
				return true;
			case "agent_message_draft":
				handleMessageDraftEvent(event.data);
				return true;
			case "agent_thinking_draft":
				handleThinkingDraftEvent(event.data);
				return true;
		}
	}
	function ingest(event) {
		if (settled) {
			if (event.type === "agent_ask") reportUndeliverableAsk(event.data, "settled-turn");
			return;
		}
		if (event.type === "agent_message_done") {
			message.creditsUsed = creditsFromChargeMicroUsd(event.data.usage?.charge_micro_usd);
			settle();
			return;
		}
		if (event.type === "agent_extension_changed") {
			handleExtensionChangedEvent(event.data);
			emit(snapshotMessage(message));
			return;
		}
		if (applyChatEvent(event)) emit(snapshotMessage(message));
	}
	function settle() {
		if (settled) return;
		settled = true;
		dropDrafts();
		closeOpenText();
		closeOpenThinking();
		settleUnresolvedToolParts();
		message.thinking = false;
		message.thinkingText = void 0;
		message.streaming = false;
		emit(snapshotMessage(message));
	}
	function retireAskPart(askId, resolution) {
		const parts = retireAskParts(message.parts, askId, resolution);
		if (parts === message.parts) return;
		message.parts = parts;
		emit(snapshotMessage(message));
	}
	return {
		ingest,
		settle,
		notifyCanvasCaughtUp,
		hasPendingCanvasSync,
		dispose,
		retireAskPart
	};
}
// src/workbench/extensions/agent/services/agent/agentKnownChat.ts
function rowClientMessageId(row) {
	const value = row.content?.client_message_id;
	return typeof value === "string" && value !== "" ? value : void 0;
}
function settledAssistantTurnIds(history) {
	const newestStatus = /* @__PURE__ */ new Map();
	for (const row of [...history].sort((a, b) => a.seq - b.seq)) if (row.role === "assistant") newestStatus.set(toTurnId(row.turn_id), row.status);
	const settled = /* @__PURE__ */ new Set();
	for (const [turnId, status] of newestStatus) if (status !== "streaming") settled.add(turnId);
	return settled;
}
function activeStreamingTurnIds(history) {
	const newestStatus = /* @__PURE__ */ new Map();
	for (const row of [...history].sort((a, b) => a.seq - b.seq)) if (row.role === "assistant") newestStatus.set(toTurnId(row.turn_id), row.status);
	const streaming = /* @__PURE__ */ new Set();
	for (const [turnId, status] of newestStatus) if (status === "streaming") streaming.add(turnId);
	return streaming;
}
function matchStrictRowTurn(row, localIds, byClientId) {
	if (row.role === "assistant") {
		const rowId = toTurnId(row.id);
		if (localIds.has(rowId)) return rowId;
		const turnId = toTurnId(row.turn_id);
		return localIds.has(turnId) ? turnId : void 0;
	}
	if (row.role === "user") {
		const clientId = rowClientMessageId(row);
		if (clientId !== void 0) {
			const byClient = byClientId.get(clientId);
			if (byClient !== void 0) return byClient;
		}
		const byRowId = byClientId.get(row.id);
		if (byRowId !== void 0) return byRowId;
		const turnId = toTurnId(row.turn_id);
		return localIds.has(turnId) ? turnId : void 0;
	}
}
function collectStrictMappings(history, localTurns) {
	const localIds = /* @__PURE__ */ new Set();
	const byClientId = /* @__PURE__ */ new Map();
	for (const turn of localTurns) {
		localIds.add(turn.turnId);
		if (turn.clientMessageId !== void 0) byClientId.set(turn.clientMessageId, turn.turnId);
	}
	const serverTurnToLocal = /* @__PURE__ */ new Map();
	const localToServerTurn = /* @__PURE__ */ new Map();
	for (const row of history) {
		const match = matchStrictRowTurn(row, localIds, byClientId);
		if (match === void 0) continue;
		const priorLocal = serverTurnToLocal.get(row.turn_id);
		if (priorLocal !== void 0 && priorLocal !== match) return {
			serverTurnToLocal,
			matchedLocalIds: /* @__PURE__ */ new Set(),
			conflict: true
		};
		const priorServer = localToServerTurn.get(match);
		if (priorServer !== void 0 && priorServer !== row.turn_id) return {
			serverTurnToLocal,
			matchedLocalIds: /* @__PURE__ */ new Set(),
			conflict: true
		};
		serverTurnToLocal.set(row.turn_id, match);
		localToServerTurn.set(match, row.turn_id);
	}
	return {
		serverTurnToLocal,
		matchedLocalIds: new Set(localToServerTurn.keys()),
		conflict: false
	};
}
function alignKnownChatHistory(history, baseHistory, localTurns) {
	if (localTurns.length === 0) {
		if (activeStreamingTurnIds(history).size > 0) return { status: "unowned-streaming" };
		return {
			status: "aligned",
			history,
			settledServerTurns: settledAssistantTurnIds(history),
			serverTurnToLocal: /* @__PURE__ */ new Map()
		};
	}
	const { serverTurnToLocal, matchedLocalIds, conflict } = collectStrictMappings(history, localTurns);
	if (conflict) return { status: "ambiguous" };
	const aligned = serverTurnToLocal.size === 0 ? history : history.map((row) => {
		const mapped = serverTurnToLocal.get(row.turn_id);
		return mapped === void 0 || row.turn_id === mapped ? row : {
			...row,
			turn_id: mapped
		};
	});
	const baseTurnIds = new Set(baseHistory.map((row) => row.turn_id));
	const localIds = new Set(localTurns.map((turn) => turn.turnId));
	const streamingTurns = activeStreamingTurnIds(aligned);
	for (const streamingId of streamingTurns) if (!localIds.has(streamingId)) return { status: matchedLocalIds.size < localTurns.length ? "ambiguous" : "unowned-streaming" };
	if (matchedLocalIds.size < localTurns.length) {
		const assistantTurns = new Set(aligned.filter((row) => row.role === "assistant").map((row) => row.turn_id));
		if (aligned.some((row) => row.role === "user" && !localIds.has(toTurnId(row.turn_id)) && !baseTurnIds.has(row.turn_id) && !assistantTurns.has(row.turn_id) && rowClientMessageId(row) === void 0)) return { status: "ambiguous" };
	}
	return {
		status: "aligned",
		history: aligned,
		settledServerTurns: settledAssistantTurnIds(aligned),
		serverTurnToLocal
	};
}
function pruneSettledLocalTurns(localTurns, settledServerTurns) {
	return localTurns.filter((turn) => !settledServerTurns.has(turn.turnId));
}
function latestWorkflowIdOf(history) {
	return history.findLast((row) => row.role === "assistant" && Boolean(row.workflow_id))?.workflow_id;
}
// src/workbench/extensions/agent/services/agent/agentTranscript.ts
function isNamedAttachment(name) {
	return typeof name === "string" && name.trim() !== "";
}
function attachmentId(entry) {
	if (!("id" in entry) || typeof entry.id !== "string" || entry.id === "") return {};
	return { id: entry.id };
}
function attachmentKind(entry) {
	if (!("kind" in entry) || !isAttachmentKind(entry.kind)) return {};
	return { kind: entry.kind };
}
function attachmentDisplayName(entry) {
	if (!("display_name" in entry) || !isNamedAttachment(entry.display_name)) return {};
	return { displayName: entry.display_name };
}
function parseAttachmentRef(entry) {
	if (typeof entry !== "object" || entry === null || !("name" in entry)) return void 0;
	if (!isNamedAttachment(entry.name)) return void 0;
	return {
		ref: entry.name,
		key: entry.name.trim(),
		...attachmentId(entry),
		...attachmentKind(entry),
		...attachmentDisplayName(entry)
	};
}
function parseAttachmentRefs(value) {
	if (!Array.isArray(value)) return [];
	return value.flatMap((entry) => {
		const parsed = parseAttachmentRef(entry);
		return parsed ? [parsed] : [];
	});
}
function isAttachmentKind(value) {
	return value === "image" || value === "video" || value === "audio";
}
function parseUserAttachments(content) {
	const refs = parseAttachmentRefs(content?.attachment_refs);
	const resolved = /* @__PURE__ */ new Map();
	for (const entry of refs) if (!resolved.has(entry.key)) resolved.set(entry.key, entry);
	const rawAttachments = content?.attachments;
	let postedNames;
	if (Array.isArray(rawAttachments)) postedNames = rawAttachments.filter(isNamedAttachment);
	const names = postedNames ?? refs.map(({ ref }) => ref);
	return names.length > 0 ? names.map((ref) => {
		const match = resolved.get(ref.trim());
		return {
			name: match?.displayName ?? ref,
			ref,
			...match?.id ? { id: match.id } : {},
			...match?.kind ? { kind: match.kind } : {}
		};
	}) : void 0;
}
/**
* A persisted user row's `workflow_references` are `{workflow_id, name,
* unavailable?}` entries describing workflows the user @-referenced in their
* message text. Parsing them rewrites the display text (dropping the raw
* reference markup) and yields the structured references the UI renders as
* chips, so this returns both together or `undefined` when there is nothing
* to apply.
*/
function parseUserWorkflowReferences(text, rawReferences) {
	if (!Array.isArray(rawReferences)) return void 0;
	const references = rawReferences.flatMap((value) => {
		if (typeof value !== "object" || value === null || !("workflow_id" in value) || !("name" in value)) return [];
		const { workflow_id: id, name } = value;
		return typeof id === "string" && typeof name === "string" ? [{
			id,
			name,
			..."unavailable" in value && value.unavailable === true ? { unavailable: true } : {}
		}] : [];
	});
	return references.length > 0 ? parseWorkflowReferences(text, references) : void 0;
}
/**
* A persisted tool-call status is `pending`/`running` while it was still in
* flight when a dead turn ended, and terminal (`success`/`error`, or the
* older `ok` success alias — see `toolCallOk`) otherwise.
*
* A restored (non-live) row has no transport left to ever settle its tool
* parts, so a `pending`/`running` status there is clamped straight to
* `done` (never rendered as a perpetual-progress chip) rather than left
* spinning forever; only `isLive` (the row is the one actively backed by a
* live transport — the run_approval mid-ask case) keeps it `streaming`.
*/
function toolCallPartState(status, isLive) {
	return (status === "pending" || status === "running") && isLive ? "streaming" : "done";
}
/**
* `undefined` while the call is still genuinely in progress (matching the
* live path, which omits `ok` until a terminal status arrives); once the
* part is in a `done` state, `success` and the older `ok` success alias
* both count as success. `'ok'` is a reload-only legacy alias, not something
* the live path ever produces or recognizes: `zAgentToolCallData.status` in
* `agentApiSchema.ts` is `z.enum(['running', 'success', 'error'])`, and the
* live resolver (`resolveToolCallState` in `agentEventTransport.ts`) only
* checks `status === 'success'` — it only ever appears on rows persisted
* before that alias was retired. Everything else, including a restored
* `pending`/`running` call that had no live transport to finish it, reads as
* failure rather than being rendered as if it succeeded.
*/
function toolCallOk(status, state) {
	if (state === "streaming") return void 0;
	return status === "success" || status === "ok";
}
/** `true` when a live row's entry has no real `tool_call_id` to key on
* (missing, null, or empty). A live row will still receive a live
* `agent_tool_call` frame for this call, keyed by its real `tool_call_id`;
* seeding a part here under the audit row's own `id` instead would leave a
* duplicate chip behind that the later live frame can never reach, stuck
* `streaming` forever — the caller drops the entry rather than seed it. */
function isLiveEntryMissingToolCallId(isLive, toolCallId) {
	return isLive && !toolCallId;
}
/** `rawDuration` restricted to a finite, non-negative number; `undefined`
* for anything else (negative, `NaN`, `Infinity`, `null`). */
function parseDurationMs(rawDuration) {
	return typeof rawDuration === "number" && Number.isFinite(rawDuration) && rawDuration >= 0 ? rawDuration : void 0;
}
/** The optional `ToolPart` fields that only appear when they have a value:
* `ok` once the call is done, `skill` when non-empty, `durationMs` once
* resolved to a finite, non-negative number. */
function toolPartOptionalFields(ok, skill, durationMs) {
	return {
		...ok !== void 0 ? { ok } : {},
		...skill ? { skill } : {},
		...durationMs !== void 0 ? { durationMs } : {}
	};
}
function parseToolCallEntry(entry, isLive) {
	const parsed = zPersistedToolCallSummary.pick({
		id: true,
		tool_call_id: true,
		tool_name: true,
		status: true,
		duration_ms: true,
		skill: true
	}).safeParse(entry);
	if (!parsed.success) return void 0;
	const { id, tool_call_id: toolCallId, tool_name: toolName, status, skill, duration_ms: rawDuration } = parsed.data;
	if (isLiveEntryMissingToolCallId(isLive, toolCallId)) return void 0;
	const state = toolCallPartState(status, isLive);
	const ok = toolCallOk(status, state);
	const durationMs = parseDurationMs(rawDuration);
	return {
		status,
		part: {
			type: "tool",
			callId: toolCallId || id,
			name: toolName,
			state,
			...toolPartOptionalFields(ok, skill, durationMs)
		}
	};
}
/**
* A persisted assistant row's `tool_calls` entries are parsed through
* `parseToolCallEntry`. A repeated `id` within the list is deduped, keeping
* the last entry's data at the first entry's position, matching how the
* live path updates a part in place rather than appending.
*/
function parseToolCalls(content, isLive) {
	const raw = content?.tool_calls;
	if (!Array.isArray(raw)) return void 0;
	const parsedByCallId = /* @__PURE__ */ new Map();
	for (const entry of raw) {
		const parsed = parseToolCallEntry(entry, isLive);
		if (parsed) parsedByCallId.set(parsed.part.callId, parsed);
	}
	return parsedByCallId.size > 0 ? [...parsedByCallId.values()] : void 0;
}
function restoredThinkingPart(entry) {
	const parsed = zPersistedThinkingEntry.safeParse(entry);
	if (!parsed.success || !parsed.data.text.trim()) return void 0;
	const part = {
		type: "thinking",
		text: parsed.data.text,
		state: "done"
	};
	if (parsed.data.truncated) part.truncated = true;
	if (parsed.data.tool_call_id) part.toolCallId = parsed.data.tool_call_id;
	return part;
}
function insertThinking(parts, content) {
	const raw = content?.thinking;
	if (!Array.isArray(raw)) return parts;
	const next = [...parts];
	let unplaced = [];
	for (const entry of raw) {
		const part = restoredThinkingPart(entry);
		if (!part) continue;
		unplaced.push(part);
		const anchor = part.toolCallId;
		const index = anchor ? next.findIndex((existing) => existing.type === "tool" && existing.callId === anchor) : -1;
		if (index === -1) continue;
		next.splice(index, 0, ...unplaced);
		unplaced = [];
	}
	return [...next, ...unplaced];
}
/** A persisted tool-call `status` of `pending`/`running` is still in flight;
* anything else (`success`/`error`/`ok`, or an unrecognized string) is
* terminal — settled for good, independent of `isLive` clamping. This
* includes `undefined`: a tool part that reached `message.parts` through a
* path this module doesn't track in `toolCallStatusByMessage` has no known
* status, and the conservative default is to treat it as already settled so
* `appendAssistantContent`'s dedupe never overwrites it. */
function isTerminalStatus(status) {
	return status !== "pending" && status !== "running";
}
/** Per-message memory of each tool call's last-applied raw `status`, keyed by
* `callId`. `appendAssistantContent` consults and updates this across a
* turn's rows (a turn can span several assistant rows) so a later row's
* terminal status can overwrite an earlier row's still-non-terminal part for
* the same call, instead of the position-preserving dedupe below always
* keeping whichever row it saw first. */
var toolCallStatusByMessage = /* @__PURE__ */ new WeakMap();
/**
* Appends a persisted assistant row's tool-call and text parts onto its
* running message. `isLive` is true when the row is the one that will be
* handed a live `AgentEventTransport` — the row the server still reports as
* `streaming` — so its still-in-flight tool parts may legitimately stay
* `streaming`.
*
* `message.parts` is shared across every assistant row of one turn (via
* `assistants.get(turnId)` in `recordAssistantRow`), but `parseToolCalls`
* only dedupes within one row's own list — two rows of the same turn that
* each carry the same `callId` would otherwise still produce two separate
* `ToolPart`s. Dedupe is hoisted here to the message level: a parsed part
* whose `callId` already appears in `message.parts` normally keeps the
* earlier part's position and data (matching the live path's turn-wide
* keying), *unless* the earlier part's status was still non-terminal
* (`pending`/`running`) and this row's is terminal — e.g. a row recorded
* while a call was paused on a run-approval ask, followed by a later row
* that settled it — in which case the later, terminal entry replaces the
* earlier one in place rather than losing to it.
*/
function appendAssistantContent(message, row, text, isLive) {
	const toolCalls = parseToolCalls(row.content, isLive);
	if (toolCalls) {
		let statusByCallId = toolCallStatusByMessage.get(message);
		if (!statusByCallId) {
			statusByCallId = /* @__PURE__ */ new Map();
			toolCallStatusByMessage.set(message, statusByCallId);
		}
		let parts = message.parts;
		const appended = [];
		for (const { part, status } of toolCalls) {
			const existingIndex = parts.findIndex((existing) => existing.type === "tool" && existing.callId === part.callId);
			if (existingIndex === -1) {
				appended.push(part);
				statusByCallId.set(part.callId, status);
				continue;
			}
			if (!isTerminalStatus(statusByCallId.get(part.callId)) && isTerminalStatus(status)) {
				parts = parts.map((existing, index) => index === existingIndex ? part : existing);
				statusByCallId.set(part.callId, status);
			}
		}
		message.parts = appended.length > 0 ? [...parts, ...appended] : parts;
	}
	message.parts = insertThinking(message.parts, row.content);
	if (text) message.parts = [...message.parts, {
		type: "text",
		text,
		state: "done"
	}];
}
function applyAssistantRow(row, message, text) {
	const isLive = row.status === "streaming";
	message.streaming = isLive;
	appendAssistantContent(message, row, text, isLive);
	if (!isLive) return void 0;
	if (row.pending_ask) message.parts.push(toAskOrNoticePart(row.pending_ask));
	return {
		messageId: toTurnId(row.id),
		message
	};
}
function applyUserRow(row, text) {
	const referenceUpdate = parseUserWorkflowReferences(text, row.content?.workflow_references);
	const prompt = parseSkillReferenceText(referenceUpdate?.text ?? text, referenceUpdate?.references);
	return {
		text: prompt.text,
		attachments: parseUserAttachments(row.content),
		workflowReferences: referenceUpdate ? prompt.workflowReferences : void 0,
		skillReference: prompt.skillReference,
		workflowId: row.workflow_id || void 0
	};
}
/** Adds `turnId` to the stable turn ordering the first time it is seen. */
function recordTurnOrder(turnId, seenTurns, turnOrder) {
	if (seenTurns.has(turnId)) return;
	seenTurns.add(turnId);
	turnOrder.push(turnId);
}
/**
* Resolves a user row's update and records it onto the per-turn maps.
* Returns the row's `workflow_id`, if any, for the caller to fold into
* `latestWorkflowId`.
*/
function recordUserRow(row, turnId, text, userTexts, userAttachments, userWorkflowReferences, userSkillReferences) {
	const update = applyUserRow(row, text);
	userTexts.set(turnId, update.text);
	if (update.attachments) userAttachments.set(turnId, update.attachments);
	if (update.workflowReferences) userWorkflowReferences.set(turnId, update.workflowReferences);
	if (update.skillReference) userSkillReferences.set(turnId, update.skillReference);
	else userSkillReferences.delete(turnId);
	return update.workflowId;
}
function recordAssistantRow(row, turnId, text, assistants) {
	const message = assistants.get(turnId) ?? createAssistantMessage(turnId);
	const rowPending = applyAssistantRow(row, message, text);
	assistants.set(turnId, message);
	return rowPending;
}
function keepAuthoritativeAsk(message, row) {
	const previousAsk = message.parts.findLast(isOpenAskPart);
	const previousAskId = previousAsk ? askIdOf(previousAsk) : void 0;
	const authoritativeAskId = row.status === "streaming" ? row.pending_ask?.ask_id ?? previousAskId : void 0;
	let keptAuthoritativeAsk = false;
	message.parts = [...message.parts].reverse().filter((part) => {
		if (!isOpenAskPart(part)) return true;
		const askId = askIdOf(part);
		if (askId === void 0 || askId !== authoritativeAskId || keptAuthoritativeAsk) return false;
		keptAuthoritativeAsk = true;
		return true;
	}).reverse();
}
/**
* Strips the liveness a row's `streaming` status granted a message that turns
* out not to be getting a transport. The parts matter as much as the flag,
* and both kinds this row could have been granted are settled here because a
* transport is the only thing that could have settled either: a still-running
* tool call is clamped, and a `runApproval` ask is dropped the way
* `agent_ask_resolved` drops it -- left in place it renders an enabled card
* whose answer would be posted against a turn that is no longer active.
*/
function settleLiveMessage(message) {
	message.streaming = false;
	message.parts = message.parts.filter((part) => !isOpenAskPart(part));
	for (const part of message.parts) {
		if (part.type !== "tool" || part.state !== "streaming") continue;
		part.state = "done";
		part.ok ??= false;
	}
}
/**
* The live turn the transcript may restore: only the thread's newest turn can
* still be running, and within that turn only its own newest assistant row
* decides. A `streaming` row that any later row has moved past — a newer turn's
* or its own turn's — is a stale write, and restoring it would hand the
* composer a turn nothing will ever settle.
*/
function liveTranscriptTurn(pendingByTurn, assistants) {
	const liveTurn = [...assistants.keys()].at(-1);
	return liveTurn === void 0 ? void 0 : pendingByTurn.get(liveTurn);
}
function recordTranscriptRow(row, state) {
	const turnId = row.turn_id;
	state.rowIds.add(row.id);
	recordTurnOrder(turnId, state.seenTurns, state.turnOrder);
	const text = typeof row.content?.text === "string" ? row.content.text : "";
	if (row.role === "user") return recordUserRow(row, turnId, text, state.userTexts, state.userAttachments, state.userWorkflowReferences, state.userSkillReferences);
	if (row.role !== "assistant") return void 0;
	const pending = recordAssistantRow(row, turnId, text, state.assistants);
	const message = state.assistants.get(turnId);
	if (message) keepAuthoritativeAsk(message, row);
	state.pendingByTurn.set(turnId, pending);
	return row.workflow_id ?? void 0;
}
function normalizeAgentTranscript(history) {
	let latestWorkflowId;
	const state = {
		turnOrder: [],
		seenTurns: /* @__PURE__ */ new Set(),
		rowIds: /* @__PURE__ */ new Set(),
		userTexts: /* @__PURE__ */ new Map(),
		userAttachments: /* @__PURE__ */ new Map(),
		userWorkflowReferences: /* @__PURE__ */ new Map(),
		userSkillReferences: /* @__PURE__ */ new Map(),
		assistants: /* @__PURE__ */ new Map(),
		pendingByTurn: /* @__PURE__ */ new Map()
	};
	for (const row of [...history].sort((a, b) => a.seq - b.seq)) {
		const workflowId = recordTranscriptRow(row, state);
		if (workflowId) latestWorkflowId = workflowId;
	}
	const live = liveTranscriptTurn(state.pendingByTurn, state.assistants);
	return {
		messages: state.turnOrder.map((turnId) => {
			const message = state.assistants.get(turnId) ?? createAssistantMessage(turnId);
			if (message === live?.message) message.streaming = true;
			else settleLiveMessage(message);
			return message;
		}),
		userTexts: state.userTexts,
		userAttachments: state.userAttachments,
		userWorkflowReferences: state.userWorkflowReferences,
		userSkillReferences: state.userSkillReferences,
		latestWorkflowId,
		rowIds: state.rowIds,
		assistantTurnIds: new Set(state.assistants.keys()),
		pending: live
	};
}
// src/workbench/extensions/agent/stores/agent/agentConversationStore.ts
var KEPT_KNOWN_CHATS = 12;
function settledCopyOf(message) {
	const copy = snapshotMessage(message);
	if (copy.streaming) settleLiveMessage(copy);
	return copy;
}
var UNKNOWN_TAB = { status: "unknown" };
function isProvisional(tab) {
	return tab.status === "unknown" || tab.status === "guessed";
}
/**
* PM-1658: how long an accepted answer waits for its `agent_ask_resolved`
* frame before the card is retired anyway. Generous, because the frame is the
* normal release and arrives in milliseconds; it exists only so a lost frame
* cannot leave the card disabled for the rest of the session.
*/
var ASK_RESOLUTION_GRACE_MS = 15e3;
function isLoadSkillPart(part) {
	return part.type === "tool" && part.name === "load_skill";
}
function pendingAskIdsOf(message) {
	return message.parts.flatMap((part) => isPendingAskPart(part) ? [part.askId] : []);
}
function reopenAsk(message, askId) {
	message.parts = message.parts.map((part) => (part.type === "askUser" || part.type === "deleteApproval") && askIdOf(part) === askId ? {
		...part,
		resolution: void 0
	} : part);
}
function anchorLocalParts(parts) {
	const localParts = [];
	let toolCount = 0;
	let textOffset = 0;
	for (const part of parts) {
		if (part.type === "text") {
			textOffset += part.text.length;
			continue;
		}
		if (part.type === "tool") {
			toolCount += 1;
			textOffset = 0;
			continue;
		}
		if (isOpenAskPart(part)) continue;
		localParts.push({
			part,
			toolCount,
			textOffset
		});
	}
	return localParts;
}
function textSplitAt(part, toolCount, textOffset, anchor) {
	if (toolCount !== anchor.toolCount) return void 0;
	const splitAt = anchor.textOffset - textOffset;
	return splitAt >= 0 && splitAt <= part.text.length ? splitAt : void 0;
}
function replaceTextWithLocalPart(parts, index, part, localPart, splitAt) {
	const before = {
		...part,
		text: part.text.slice(0, splitAt)
	};
	const after = {
		...part,
		text: part.text.slice(splitAt)
	};
	parts.splice(index, 1, ...before.text ? [before] : [], localPart, ...after.text ? [after] : []);
}
function insertAnchoredLocalPart(parts, anchor) {
	let toolCount = 0;
	let textOffset = 0;
	for (let index = 0; index < parts.length; index += 1) {
		const part = parts[index];
		if (part.type === "tool") {
			if (toolCount === anchor.toolCount && textOffset === anchor.textOffset) {
				parts.splice(index, 0, anchor.part);
				return;
			}
			toolCount += 1;
			textOffset = 0;
			continue;
		}
		if (part.type !== "text") continue;
		const splitAt = textSplitAt(part, toolCount, textOffset, anchor);
		if (splitAt === void 0) {
			textOffset += part.text.length;
			continue;
		}
		replaceTextWithLocalPart(parts, index, part, anchor.part, splitAt);
		return;
	}
	parts.push(anchor.part);
}
function interleaveLocalParts(persistedParts, localParts) {
	const mergedParts = [...persistedParts];
	let groupStart = 0;
	while (groupStart < localParts.length) {
		const first = localParts[groupStart];
		let groupEnd = groupStart + 1;
		while (groupEnd < localParts.length && localParts[groupEnd].toolCount === first.toolCount && localParts[groupEnd].textOffset === first.textOffset) groupEnd += 1;
		for (let index = groupEnd - 1; index >= groupStart; index -= 1) insertAnchoredLocalPart(mergedParts, localParts[index]);
		groupStart = groupEnd;
	}
	return mergedParts;
}
function preserveLiveToolStartTimes(persistedParts, liveParts) {
	const startsByCallId = /* @__PURE__ */ new Map();
	for (const part of liveParts) if (part.type === "tool" && part.startedAtMs !== void 0) startsByCallId.set(part.callId, part.startedAtMs);
	return persistedParts.map((part) => {
		if (part.type !== "tool" || part.startedAtMs !== void 0) return part;
		const startedAtMs = startsByCallId.get(part.callId);
		return startedAtMs === void 0 ? part : {
			...part,
			startedAtMs
		};
	});
}
function toolCallIdsOf(parts) {
	return parts.flatMap((part) => part.type === "tool" ? [part.callId] : []);
}
function liveToolOffset(liveParts, persistedParts) {
	const live = toolCallIdsOf(liveParts);
	const persisted = toolCallIdsOf(persistedParts);
	if (live.length === 0) return persisted.length;
	for (const [index, callId] of live.entries()) {
		const at = persisted.indexOf(callId);
		if (at >= index) return at - index;
	}
	return Math.max(0, persisted.length - live.length);
}
function storedCallIdOf(liveParts, persistedParts, offset) {
	const liveCallIds = toolCallIdsOf(liveParts);
	const persistedCallIds = toolCallIdsOf(persistedParts);
	const persisted = new Set(persistedCallIds);
	const live = new Set(liveCallIds);
	return (callId) => {
		if (persisted.has(callId)) return callId;
		const position = liveCallIds.indexOf(callId) + offset;
		const atPosition = position < persistedCallIds.length ? persistedCallIds.at(position) : void 0;
		return atPosition !== void 0 && !live.has(atPosition) ? atPosition : callId;
	};
}
function preserveCanvasVerdicts(liveParts, persistedParts, alignedOffset = liveToolOffset(liveParts, persistedParts)) {
	const exactIdsOnly = alignedOffset === "exact-ids";
	const offset = exactIdsOnly ? 0 : alignedOffset;
	const storedCallId = storedCallIdOf(liveParts, persistedParts, offset);
	const liveTools = toolPartsOf(liveParts);
	const persistedCallIds = new Set(toolCallIdsOf(persistedParts));
	const liveCounts = toolNameCounts(liveTools);
	const alignedCounts = toolNameCounts(toolPartsOf(persistedParts).slice(offset, offset + liveTools.length));
	const liveByStoredCallId = /* @__PURE__ */ new Map();
	for (const part of liveTools) {
		if (!persistedCallIds.has(part.callId) && (exactIdsOnly || liveCounts.get(part.name) !== alignedCounts.get(part.name))) continue;
		liveByStoredCallId.set(storedCallId(part.callId), part);
	}
	return persistedParts.map((part) => {
		if (part.type !== "tool" || part.ok !== true) return part;
		const live = liveByStoredCallId.get(part.callId);
		if (live?.name !== part.name) return part;
		const canvasConfirmed = liveCanvasVerdict(live);
		return canvasConfirmed === void 0 ? part : {
			...part,
			canvasConfirmed
		};
	});
}
function toolPartsOf(parts) {
	return parts.filter((part) => part.type === "tool");
}
function toolNameCounts(tools) {
	const counts = /* @__PURE__ */ new Map();
	for (const tool of tools) counts.set(tool.name, (counts.get(tool.name) ?? 0) + 1);
	return counts;
}
function liveCanvasVerdict(part) {
	if (part.canvasConfirmed !== void 0) return part.canvasConfirmed;
	return part.ok === true && part.state === "streaming" ? false : void 0;
}
function finishSnapshotTurn(message, persistedParts) {
	const offset = liveToolOffset(message.parts, persistedParts);
	finishWithPersistedParts(message, persistedParts, {
		canvasOffset: offset,
		toolCountOf: behindLiveCallId(message.parts, persistedParts, offset)
	});
}
function finishReconnectedTurn(message, persistedParts) {
	finishWithPersistedParts(message, persistedParts, {
		canvasOffset: "exact-ids",
		toolCountOf: behindLiveCallId(message.parts, persistedParts, 0)
	});
}
function behindLiveCallId(liveParts, persistedParts, offset) {
	const liveCallIds = toolCallIdsOf(liveParts);
	const persistedCallIds = toolCallIdsOf(persistedParts);
	return (toolCount) => {
		if (toolCount === 0) return offset;
		const at = persistedCallIds.indexOf(liveCallIds[toolCount - 1]);
		return at < 0 ? toolCount + offset : at + 1;
	};
}
function finishActiveTurn(slot, persistedParts, missedFrames) {
	if (persistedParts === void 0) finishWithPersistedParts(slot.message, persistedParts);
	else if (slot.origin === "snapshot") finishSnapshotTurn(slot.message, persistedParts);
	else if (missedFrames) finishReconnectedTurn(slot.message, persistedParts);
	else finishWithPersistedParts(slot.message, persistedParts);
}
function finishWithPersistedParts(message, persistedParts, alignment = { toolCountOf: (toolCount) => toolCount }) {
	if (persistedParts === void 0) {
		message.parts = message.parts.filter((part) => !isOpenAskPart(part));
		for (const part of message.parts) {
			if (!("state" in part) || part.state !== "streaming") continue;
			if (part.type === "tool" && part.ok !== void 0) continue;
			part.state = "done";
		}
		return;
	}
	const persistedHasThinking = persistedParts.some((part) => part.type === "thinking");
	message.parts = interleaveLocalParts(preserveLiveToolStartTimes(preserveCanvasVerdicts(message.parts, persistedParts, alignment.canvasOffset), message.parts), anchorLocalParts(message.parts).filter(({ part }) => !persistedHasThinking || part.type !== "thinking").map((anchor) => ({
		...anchor,
		toolCount: alignment.toolCountOf(anchor.toolCount)
	})));
}
var MAX_DEPARTED_TURNS = 32;
var MAX_RETIRED_ASKS_PER_THREAD = 128;
var blankChatCounter = 0;
function nextBlankChatId() {
	return `blank-${++blankChatCounter}`;
}
var useAgentConversationStore = defineStore("agentConversation", () => {
	const messages = ref([]);
	const threadId = ref(null);
	const userTexts = ref(/* @__PURE__ */ new Map());
	const userAttachments = ref(/* @__PURE__ */ new Map());
	const userTags = ref(/* @__PURE__ */ new Map());
	const userWorkflowReferences = ref(/* @__PURE__ */ new Map());
	const userSkillReferences = ref(/* @__PURE__ */ new Map());
	/**
	* Skill names in the last loaded history; each load replaces it, and live
	* turns never add to it. Marks when an opened conversation needs the
	* saved-skill catalog its references are shown against.
	*/
	const historySkillNames = shallowRef([]);
	const attachmentNamesByThread = /* @__PURE__ */ new Map();
	const latestWorkflowId = ref();
	const resolvedPaywallIds = ref(/* @__PURE__ */ new Set());
	const activeSlot = shallowRef(null);
	let canvasSyncGate = () => "none";
	let canvasSyncOutcomeCount = () => 0;
	const settledActiveTransports = /* @__PURE__ */ new Set();
	const backgroundTurns = shallowReactive(/* @__PURE__ */ new Map());
	const activeBlankChatId = ref(nextBlankChatId());
	const pendingSends = shallowReactive(/* @__PURE__ */ new Map());
	let nextPendingSendOrder = 0;
	let resolveTurnTab = () => UNKNOWN_TAB;
	const turnCompleted = createEventHook();
	const unreconciledSnapshotTurns = /* @__PURE__ */ new Map();
	const snapshotTurnSettled = createEventHook();
	const pendingSendsReconciled = createEventHook();
	const transcriptHydrated = createEventHook();
	const blankChatFailuresBound = createEventHook();
	const missedFrameTurnIds = /* @__PURE__ */ new Set();
	const workflowStore = useWorkflowStore();
	const openTabPaths = computed(() => new Map(workflowStore.openWorkflows.map((workflow) => [workflow.instanceId, workflow.path])));
	let hydratedMessageIds = /* @__PURE__ */ new Set();
	let hydratedTurnIds = /* @__PURE__ */ new Map();
	let hydratedAssistantTurnIds = /* @__PURE__ */ new Set();
	const demotedSnapshotByStash = /* @__PURE__ */ new Map();
	const restoredBackgroundMessageIds = /* @__PURE__ */ new Set();
	const reportedPaywallImpressions = /* @__PURE__ */ new Set();
	const approvalShownAtByAsk = /* @__PURE__ */ new Map();
	const shownApprovalIds = /* @__PURE__ */ new Set();
	const reportedTurnCredits = /* @__PURE__ */ new Map();
	const undeliverableAskReporter = createUndeliverableAskReporter();
	const departedTurns = /* @__PURE__ */ new Map();
	const activeTurnId = computed(() => activeSlot.value?.turnId ?? null);
	function setTurnTabResolver(resolve) {
		resolveTurnTab = resolve;
	}
	function openPathOf(tab) {
		return "workflowInstanceId" in tab ? openTabPaths.value.get(tab.workflowInstanceId) ?? null : null;
	}
	function announceCompletion(tab) {
		const path = openPathOf(tab);
		if (path !== null) turnCompleted.trigger(path);
	}
	function refreshBackgroundAskIds(entry) {
		const pendingAskIds = pendingAskIdsOf(entry.message);
		if (!isEqual(pendingAskIds, entry.pendingAskIds)) updateBackgroundTurn(entry.messageId, { pendingAskIds });
	}
	function updateBackgroundTurn(turnId, change) {
		const entry = backgroundTurns.get(turnId);
		if (entry) backgroundTurns.set(turnId, {
			...entry,
			...change
		});
	}
	function assignTurnTab(matches, workflowInstanceId) {
		const tab = {
			status: "known",
			workflowInstanceId
		};
		const slot = activeSlot.value;
		if (slot !== null && matches(slot.turnId, slot.threadId, slot.tab)) activeSlot.value = {
			...slot,
			tab
		};
		for (const entry of backgroundTurns.values()) if (!entry.settled && matches(entry.messageId, entry.threadId, entry.tab)) updateBackgroundTurn(entry.messageId, { tab });
	}
	function moveTurnToTab(turnId, workflowInstanceId) {
		assignTurnTab((id) => id === turnId, workflowInstanceId);
	}
	function adoptThreadTab(owner, workflowInstanceId) {
		assignTurnTab((_id, thread, tab) => thread === owner && isProvisional(tab), workflowInstanceId);
	}
	function rememberReportedCharge(turnId, message) {
		if (message.creditsUsed !== void 0) reportedTurnCredits.set(turnId, message.creditsUsed);
	}
	function publishMessage(turnId, message) {
		rememberReportedCharge(turnId, message);
		replaceActive(message);
		const entry = backgroundTurns.get(turnId);
		if (activeSlot.value?.turnId !== turnId && (!entry || entry.settled)) syncKnownTurnMessage(entry?.threadId ?? threadId.value, turnId, message);
		const unreconciled = unreconciledSnapshotTurns.get(turnId);
		if (unreconciled !== void 0) announceReconcilableSnapshotTurn(unreconciled);
		if (entry) refreshBackgroundAskIds(entry);
	}
	function recordApprovalShown(askId, turnId, shownAt) {
		if (shownApprovalIds.has(askId)) return false;
		shownApprovalIds.add(askId);
		approvalShownAtByAsk.set(askId, {
			shownAt,
			turnId
		});
		return true;
	}
	function approvalShownAt(askId) {
		return approvalShownAtByAsk.get(askId)?.shownAt;
	}
	function approvalTurnId(askId) {
		return approvalShownAtByAsk.get(askId)?.turnId;
	}
	function forgetApprovalTiming(askId) {
		approvalShownAtByAsk.delete(askId);
	}
	function forgetApproval(askId) {
		forgetApprovalTiming(askId);
		shownApprovalIds.delete(askId);
	}
	function forgetAllApprovals() {
		approvalShownAtByAsk.clear();
		shownApprovalIds.clear();
	}
	function replaceActive(message) {
		const index = messages.value.findIndex((m) => m.id === message.id);
		if (index >= 0) messages.value[index] = message;
	}
	function rememberAttachmentNames(attachments) {
		const currentThreadId = threadId.value;
		if (currentThreadId === null) return;
		const names = attachmentNamesByThread.get(currentThreadId) ?? /* @__PURE__ */ new Map();
		for (const attachment of attachments) if (attachment.ref) names.set(attachment.ref, attachment.name);
		attachmentNamesByThread.set(currentThreadId, names);
	}
	function recordUser(turnId, text, attachments, tags, workflowReferences) {
		const prompt = parseSkillReferenceText(text, workflowReferences);
		userTexts.value.set(turnId, prompt.text);
		if (prompt.skillReference) userSkillReferences.value.set(turnId, prompt.skillReference);
		else userSkillReferences.value.delete(turnId);
		if (attachments !== void 0 && attachments.length > 0) {
			userAttachments.value.set(turnId, attachments);
			rememberAttachmentNames(attachments);
		}
		if (tags !== void 0 && tags.length > 0) userTags.value.set(turnId, tags);
		if (workflowReferences !== void 0 && workflowReferences.length > 0) userWorkflowReferences.value.set(turnId, prompt.workflowReferences);
	}
	function setThreadId(id) {
		if (id !== threadId.value) forgetAllApprovals();
		threadId.value = id;
	}
	function recordSettledReply(turnId, text, parts) {
		recordUser(turnId, text);
		const message = createAssistantMessage(turnId);
		message.streaming = false;
		message.parts = parts;
		messages.value.push(message);
	}
	function recordFailedSend(turnId, text, noticeText, retryAfterSeconds) {
		recordSettledReply(turnId, text, [{
			type: "notice",
			level: "error",
			text: noticeText,
			retryAfterSeconds
		}]);
	}
	function recordPaywall(turnId, text, message) {
		recordSettledReply(turnId, text, [{
			type: "paywall",
			message
		}]);
	}
	function resolvePaywalls() {
		const resolved = new Set(resolvedPaywallIds.value);
		for (const message of messages.value) if (message.parts.some((part) => part.type === "paywall")) resolved.add(message.id);
		for (const [id, send] of pendingSends) if (send.failure?.kind === "paywall" && !send.paywallResolved) pendingSends.set(id, {
			...send,
			paywallResolved: true
		});
		resolvedPaywallIds.value = resolved;
	}
	function claimPaywallImpression(turnId) {
		if (reportedPaywallImpressions.has(turnId)) return false;
		reportedPaywallImpressions.add(turnId);
		return true;
	}
	function retireAsk(askId, resolution, owner, permanent = true, provisionalTurnId, preserveSubmitted = false) {
		const key = threadKey(owner);
		const askTurnId = askOwnerMessageId(askId, owner) ?? submittedAskAnswers.get(askId)?.messageId ?? provisionalTurnId;
		if (key === threadKey()) {
			messages.value = messages.value.map((message) => {
				const parts = retireAskParts(message.parts, askId, resolution);
				return parts === message.parts ? message : {
					...message,
					parts
				};
			});
			activeSlot.value?.transport.retireAskPart(askId, resolution);
			for (const settledTransport of settledActiveTransports) settledTransport.retireAskPart(askId, resolution);
		}
		for (const entry of backgroundTurns.values()) if (entry.threadId === key) entry.transport.retireAskPart(askId, resolution);
		const known = knownChats.get(key);
		if (known) for (const turn of known.localTurns) {
			const parts = retireAskParts(turn.message.parts, askId, resolution);
			if (parts !== turn.message.parts) turn.message = {
				...turn.message,
				parts
			};
		}
		rememberRetiredAsk(key, askId, resolution, permanent, askTurnId);
		clearAskRetirementWatchdog(askId);
		if (!preserveSubmitted) {
			clearAskResolutionReportWatchdog(askId);
			submittedAskAnswers.delete(askId);
		}
		setAskAnswering(askId, false);
	}
	const retiredAsks = /* @__PURE__ */ new Map();
	const retirementTurnAliases = /* @__PURE__ */ new Map();
	const provisionalRetiredAsks = /* @__PURE__ */ new Map();
	function rememberRetiredAsk(owner, askId, resolution, permanent, askTurnId) {
		if (!permanent) {
			const provisional = provisionalRetiredAsksFor(owner);
			provisional.delete(askId);
			provisional.set(askId, {
				turnId: askTurnId ?? "",
				resolution
			});
			while (provisional.size > MAX_RETIRED_ASKS_PER_THREAD) provisional.delete(provisional.keys().next().value);
			return;
		}
		const retired = retiredAsksFor(owner);
		const provisional = provisionalRetiredAsksFor(owner);
		const provisionalTurnId = provisional.get(askId)?.turnId;
		const prior = retired.get(askId);
		const messageId = askTurnId ?? (provisionalTurnId ? toTurnId(provisionalTurnId) : prior?.turnId);
		const turnId = messageId === void 0 ? void 0 : logicalRetirementTurnId(owner, messageId);
		retired.delete(askId);
		retired.set(askId, {
			turnId,
			resolution: settleResolution(prior?.resolution, resolution)
		});
		provisional.delete(askId);
		if (messageId === void 0 || !isLiveApprovalTurn(owner, messageId, turnId)) pruneRetiredAsks(owner);
	}
	function logicalRetirementTurnId(owner, messageId) {
		return (threadId.value === owner ? hydratedTurnIds.get(messageId) : void 0) ?? retirementTurnAliases.get(owner)?.get(messageId) ?? liveTurnMessage({
			threadId: owner,
			messageId
		})?.id ?? messageId;
	}
	function isLiveApprovalTurn(owner, messageId, turnId) {
		if (liveTurnMessage({
			threadId: owner,
			messageId
		}) !== null) return true;
		return liveTurns().some((live) => live.threadId === owner && logicalRetirementTurnId(owner, live.messageId) === turnId);
	}
	function liveRetirementTurnIds(owner, settledTurnId) {
		return new Set(liveTurns().filter((turn) => turn.threadId === owner && turn.messageId !== settledTurnId).map((turn) => logicalRetirementTurnId(owner, turn.messageId)));
	}
	function retainHydratedRetirementAliases(owner) {
		const liveTurnIds = liveRetirementTurnIds(owner);
		const aliases = retirementTurnAliases.get(owner) ?? /* @__PURE__ */ new Map();
		for (const [rowId, turnId] of hydratedTurnIds) if (liveTurnIds.has(turnId)) aliases.set(rowId, turnId);
		if (aliases.size > 0) retirementTurnAliases.set(owner, aliases);
	}
	function pruneRetirementAliases(owner, liveTurnIds) {
		const aliases = retirementTurnAliases.get(owner);
		if (!aliases) return;
		for (const [rowId, turnId] of aliases) if (!liveTurnIds.has(turnId)) aliases.delete(rowId);
		if (aliases.size === 0) retirementTurnAliases.delete(owner);
	}
	function pruneRetiredAsks(owner, settledTurnId) {
		const liveTurnIds = liveRetirementTurnIds(owner, settledTurnId);
		pruneRetirementAliases(owner, liveTurnIds);
		const retired = retiredAsks.get(owner);
		if (retired === void 0 || retired.size <= MAX_RETIRED_ASKS_PER_THREAD) return;
		const inactiveAskIds = [];
		for (const [askId, { turnId }] of retired) if (turnId === void 0 || !liveTurnIds.has(logicalRetirementTurnId(owner, turnId))) inactiveAskIds.push(askId);
		const overflow = inactiveAskIds.length - MAX_RETIRED_ASKS_PER_THREAD;
		for (const askId of inactiveAskIds.slice(0, Math.max(overflow, 0))) retired.delete(askId);
	}
	const threadKey = (owner) => owner ?? threadId.value ?? "";
	function retiredAsksFor(owner) {
		const key = threadKey(owner);
		const retired = retiredAsks.get(key) ?? /* @__PURE__ */ new Map();
		retiredAsks.set(key, retired);
		return retired;
	}
	function provisionalRetiredAsksFor(owner) {
		const key = threadKey(owner);
		const retired = provisionalRetiredAsks.get(key) ?? /* @__PURE__ */ new Map();
		provisionalRetiredAsks.set(key, retired);
		return retired;
	}
	function isAskRetired(askId, owner) {
		const key = threadKey(owner);
		return retiredAsks.get(key)?.has(askId) === true || provisionalRetiredAsks.get(key)?.has(askId) === true;
	}
	function isAskPermanentlyRetired(askId, owner) {
		return retiredAsks.get(threadKey(owner))?.has(askId) === true;
	}
	function confirmAskPending(askId, owner) {
		const key = threadKey(owner);
		const provisional = provisionalRetiredAsks.get(key);
		if (provisional?.delete(askId) !== true) return;
		if (provisional.size === 0) provisionalRetiredAsks.delete(key);
		if (retiredAsks.get(key)?.has(askId) === true) return;
		reopenAskInThread(key, askId);
	}
	function reopenAskInThread(key, askId) {
		const reopen = (message) => reopenAsk(message, askId);
		if (activeSlot.value?.threadId === key) reopen(activeSlot.value.message);
		for (const entry of backgroundTurns.values()) if (entry.threadId === key) {
			reopen(entry.message);
			refreshBackgroundAskIds(entry);
		}
		if (key === threadKey()) messages.value.forEach(reopen);
		const known = knownChats.get(key);
		if (known) for (const turn of known.localTurns) reopenAsk(turn.message, askId);
	}
	const submittedAskAnswers = /* @__PURE__ */ new Map();
	function recordAskAnswer(askId, answer, owner, knownKind, knownMessageId, knownMinSelections) {
		clearAskResolutionReportWatchdog(askId);
		const prior = submittedAskAnswers.get(askId);
		const kind = knownKind ?? messages.value.map((message) => askKindOf(message.parts, askId)).find((found) => found !== void 0) ?? "unknown";
		submittedAskAnswers.set(askId, {
			answer,
			kind,
			minSelections: knownMinSelections ?? messages.value.map((message) => askMinSelectionsOf(message.parts, askId)).find((found) => found !== void 0) ?? prior?.minSelections,
			owner: threadKey(owner),
			messageId: knownMessageId ?? askOwnerMessageId(askId, owner) ?? prior?.messageId
		});
	}
	function askOwnerMessageId(askId, owner) {
		const key = threadKey(owner);
		if (activeSlot.value?.threadId === key && activeSlot.value.message.parts.some((part) => askIdOf(part) === askId)) return activeSlot.value.turnId;
		for (const entry of backgroundTurns.values()) if (entry.threadId === key && entry.message.parts.some((part) => askIdOf(part) === askId)) return entry.messageId;
	}
	function submittedAskAnswer(askId) {
		return submittedAskAnswers.get(askId)?.answer;
	}
	function submittedAskKind(askId) {
		return submittedAskAnswers.get(askId)?.kind;
	}
	function submittedAskMessageId(askId) {
		return submittedAskAnswers.get(askId)?.messageId;
	}
	function submittedAskMinSelections(askId) {
		return submittedAskAnswers.get(askId)?.minSelections;
	}
	function takeSubmittedAskAnswer(askId) {
		const answer = submittedAskAnswers.get(askId);
		submittedAskAnswers.delete(askId);
		return answer;
	}
	function markAskAwaitingResolution(askId, kind, onExpired) {
		const submitted = submittedAskAnswers.get(askId);
		if (!submitted) return;
		submitted.awaitingResolution = kind;
		submitted.onResolutionExpired = onExpired;
		submitted.resolutionDeadline ??= Date.now() + ASK_RESOLUTION_GRACE_MS;
		clearAskResolutionReportWatchdog(askId);
		askResolutionReportWatchdogs.set(askId, setTimeout(() => {
			clearAskResolutionReportWatchdog(askId);
			expireAskResolution(askId);
		}, Math.max(0, submitted.resolutionDeadline - Date.now())));
	}
	function asksAwaitingResolution() {
		return [...submittedAskAnswers].filter(([, submitted]) => submitted.awaitingResolution !== void 0).map(([askId, submitted]) => ({
			askId,
			kind: submitted.awaitingResolution,
			owner: submitted.owner,
			...submitted.cleanupDeferred !== void 0 ? { cleanupDeferred: submitted.cleanupDeferred } : {}
		}));
	}
	function clearAskAwaitingResolution(askId) {
		const submitted = submittedAskAnswers.get(askId);
		if (submitted) {
			submitted.awaitingResolution = void 0;
			submitted.onResolutionExpired = void 0;
			submitted.resolutionDeadline = void 0;
		}
		clearAskResolutionReportWatchdog(askId);
	}
	function deferSubmittedAskCleanup(askId, source = "conflict") {
		const submitted = submittedAskAnswers.get(askId);
		if (!submitted) return;
		submitted.cleanupDeferred = source;
		submitted.awaitingResolution = "conflict";
		submitted.resolutionDeadline ??= Date.now() + ASK_RESOLUTION_GRACE_MS;
		clearAskResolutionReportWatchdog(askId);
		askResolutionReportWatchdogs.set(askId, setTimeout(() => {
			clearAskResolutionReportWatchdog(askId);
			completeAskResolutionReport(askId);
		}, Math.max(0, submitted.resolutionDeadline - Date.now())));
	}
	function completeAskResolutionReport(askId) {
		if (!submittedAskAnswers.get(askId)) return;
		clearAskAwaitingResolution(askId);
		submittedAskAnswers.delete(askId);
		setAskAnswering(askId, false);
	}
	function expireAskResolution(askId) {
		const onExpired = submittedAskAnswers.get(askId)?.onResolutionExpired;
		if (onExpired?.() === false) return;
		completeAskResolutionReport(askId);
	}
	function clearSettledAskState(turn) {
		if (typeof turn === "string") {
			provisionalRetiredAsks.delete(turn);
			for (const [askId, submitted] of submittedAskAnswers) if (submitted.owner === turn && submitted.cleanupDeferred === void 0 && submitted.awaitingResolution === void 0 && !answeringAskIds.value.has(askId)) submittedAskAnswers.delete(askId);
			return;
		}
		clearSettledProvisionalAsks(turn);
		pruneRetiredAsks(turn.threadId, turn.messageId);
		for (const [askId, submitted] of submittedAskAnswers) if (submitted.owner === turn.threadId && submitted.messageId === turn.messageId && submitted.cleanupDeferred === void 0 && submitted.awaitingResolution === void 0 && !answeringAskIds.value.has(askId)) submittedAskAnswers.delete(askId);
	}
	function clearSettledProvisionalAsks(turn) {
		const provisional = provisionalRetiredAsks.get(turn.threadId);
		if (provisional === void 0) return;
		for (const [askId, retired] of provisional) if (retired.turnId === turn.messageId) provisional.delete(askId);
		if (provisional.size === 0) provisionalRetiredAsks.delete(turn.threadId);
	}
	function discardDetachedAskState() {
		const retainedThreads = new Set([...backgroundTurns.values()].map((turn) => turn.threadId));
		if (threadId.value !== null) retainedThreads.add(threadId.value);
		for (const owner of retiredAsks.keys()) if (!retainedThreads.has(owner)) retiredAsks.delete(owner);
		for (const owner of retirementTurnAliases.keys()) if (!retainedThreads.has(owner)) retirementTurnAliases.delete(owner);
		for (const owner of provisionalRetiredAsks.keys()) if (!retainedThreads.has(owner)) provisionalRetiredAsks.delete(owner);
		for (const [askId, submitted] of submittedAskAnswers) {
			if (retainedThreads.has(submitted.owner)) continue;
			if (submitted.awaitingResolution === void 0) {
				clearAskRetirementWatchdog(askId);
				submittedAskAnswers.delete(askId);
				setAskAnswering(askId, false);
			}
		}
	}
	const askRetirementWatchdogs = /* @__PURE__ */ new Map();
	const askResolutionReportWatchdogs = /* @__PURE__ */ new Map();
	function clearAskRetirementWatchdog(askId) {
		const watchdog = askRetirementWatchdogs.get(askId);
		if (watchdog === void 0) return;
		clearTimeout(watchdog.timer);
		askRetirementWatchdogs.delete(askId);
	}
	function hasPendingAskCommit(askId) {
		return askRetirementWatchdogs.has(askId);
	}
	function clearAskResolutionReportWatchdog(askId) {
		const timer = askResolutionReportWatchdogs.get(askId);
		if (timer === void 0) return;
		clearTimeout(timer);
		askResolutionReportWatchdogs.delete(askId);
	}
	const answeringAskIds = ref(/* @__PURE__ */ new Set());
	function setAskAnswering(askId, answering) {
		const next = new Set(answeringAskIds.value);
		if (answering) next.add(askId);
		else next.delete(askId);
		answeringAskIds.value = next;
	}
	function commitAsk(askId, owner, committed) {
		if (!activeTurnOwnsAsk(askId) || owner !== threadKey()) {
			retireAsk(askId, committed, owner);
			return;
		}
		clearAskRetirementWatchdog(askId);
		askRetirementWatchdogs.set(askId, {
			owner,
			timer: setTimeout(() => {
				expireAskResolution(askId);
				retireAsk(askId, committed, owner, true, void 0, submittedAskAnswers.get(askId)?.awaitingResolution !== void 0);
			}, ASK_RESOLUTION_GRACE_MS)
		});
	}
	function currentOrigin() {
		return threadId.value !== null ? {
			kind: "thread",
			threadId: threadId.value
		} : {
			kind: "blank",
			blankChatId: activeBlankChatId.value
		};
	}
	function originsEqual(a, b) {
		return a.kind === "thread" && b.kind === "thread" ? a.threadId === b.threadId : a.kind === "blank" && b.kind === "blank" && a.blankChatId === b.blankChatId;
	}
	function isOriginOnScreen(origin) {
		return originsEqual(origin, currentOrigin());
	}
	const pendingSendsForCurrentChat = computed(() => [...pendingSends.values()].filter((send) => isOriginOnScreen(send.origin)));
	const hasSendingPendingSend = computed(() => pendingSendsForCurrentChat.value.some((send) => send.status === "sending"));
	function hasSendingForOrigin(origin, excludeClientMessageId) {
		for (const send of pendingSends.values()) if (send.status === "sending" && send.clientMessageId !== excludeClientMessageId && originsEqual(send.origin, origin)) return true;
		return false;
	}
	function hasLiveTurnForOrigin(origin) {
		if (origin.kind !== "thread") return false;
		return liveTurns().some((turn) => turn.threadId === origin.threadId);
	}
	function isOriginBusy(origin) {
		return hasSendingForOrigin(origin) || hasLiveTurnForOrigin(origin);
	}
	function resolvePendingSendTab(tab, targetTabPath, targetTabInstanceId) {
		if (tab) return tab;
		if (targetTabInstanceId) return {
			status: "known",
			workflowInstanceId: targetTabInstanceId
		};
		if (targetTabPath) {
			const match = workflowStore.openWorkflows.find((workflow) => workflow.path === targetTabPath);
			if (match) return {
				status: "known",
				workflowInstanceId: match.instanceId
			};
		}
		return resolveTurnTab();
	}
	function pendingSendTurnTabs(coveredPaths) {
		const sending = [];
		for (const send of pendingSends.values()) {
			if (send.status !== "sending") continue;
			const path = openPathOf(send.tab);
			if (path === null || coveredPaths.has(path)) continue;
			coveredPaths.add(path);
			sending.push({
				path,
				awaitingApproval: false
			});
		}
		return sending;
	}
	function startPendingSend(input) {
		const parsed = parseSkillReferenceText(input.text, input.workflowReferences);
		const origin = input.origin ?? currentOrigin();
		const knownTurnIdsAtSend = origin.kind === "thread" && isOriginOnScreen(origin) ? new Set(knownUserTurnIds()) : void 0;
		const record = {
			...input,
			workspaceId: input.workspaceId ?? null,
			rawText: input.rawText ?? input.text,
			sentAttachments: input.sentAttachments ?? [],
			sentTags: input.sentTags ?? [],
			origin,
			tab: resolvePendingSendTab(input.tab, input.targetTabPath, input.targetTabInstanceId),
			text: parsed.text,
			workflowReferences: parsed.workflowReferences,
			skillReference: parsed.skillReference,
			knownTurnIdsAtSend,
			status: "sending",
			createdOrder: ++nextPendingSendOrder
		};
		pendingSends.set(record.clientMessageId, record);
		return record;
	}
	const displayedTurnServerIds = /* @__PURE__ */ new Map();
	function recordDisplayedTurnAliases(serverTurnToLocal) {
		for (const [serverTurnId, localTurnId] of serverTurnToLocal) {
			if (serverTurnId === localTurnId) continue;
			let aliases = displayedTurnServerIds.get(localTurnId);
			if (!aliases) {
				aliases = /* @__PURE__ */ new Set();
				displayedTurnServerIds.set(localTurnId, aliases);
			}
			aliases.add(serverTurnId);
		}
	}
	function knownUserTurnIds() {
		const ids = new Set(userTexts.value.keys());
		for (const [localTurnId, aliases] of displayedTurnServerIds) {
			if (!userTexts.value.has(localTurnId)) continue;
			for (const serverTurnId of aliases) ids.add(toTurnId(serverTurnId));
		}
		return [...ids];
	}
	function capturePendingSendCanvasBaseline(clientMessageId) {
		const existing = pendingSends.get(clientMessageId);
		if (!existing || existing.status !== "sending") return;
		pendingSends.set(clientMessageId, {
			...existing,
			canvasOutcomeAtStart: canvasSyncOutcomeCount(),
			canvasEvidence: []
		});
	}
	function failPendingSend(clientMessageId, failure) {
		const existing = pendingSends.get(clientMessageId);
		if (!existing) return false;
		const normalizedFailure = failure.retryAfterSeconds !== void 0 && failure.retryAtMs === void 0 ? {
			...failure,
			retryAtMs: Date.now() + failure.retryAfterSeconds * 1e3
		} : failure;
		pendingSends.set(clientMessageId, {
			...existing,
			status: "failed",
			failure: normalizedFailure,
			paywallResolved: void 0,
			canvasOutcomeAtStart: void 0,
			canvasEvidence: void 0
		});
		return true;
	}
	function retryPendingSend(oldClientMessageId, newClientMessageId) {
		const existing = pendingSends.get(oldClientMessageId);
		if (!existing) return void 0;
		const updated = {
			...existing,
			clientMessageId: newClientMessageId,
			knownTurnIdsAtSend: existing.origin.kind === "thread" && isOriginOnScreen(existing.origin) ? /* @__PURE__ */ new Set([...existing.knownTurnIdsAtSend ?? [], ...knownUserTurnIds()]) : existing.knownTurnIdsAtSend,
			precedesThreadTranscript: void 0,
			status: "sending",
			failure: void 0,
			paywallResolved: void 0,
			stopRequested: void 0,
			canvasOutcomeAtStart: void 0,
			canvasEvidence: void 0
		};
		const entriesInOrder = [...pendingSends.entries()];
		pendingSends.clear();
		for (const [key, value] of entriesInOrder) if (key === oldClientMessageId) pendingSends.set(newClientMessageId, updated);
		else pendingSends.set(key, value);
		return updated;
	}
	function markPendingSendStopped(origin, method) {
		let marked = false;
		for (const [id, send] of pendingSends) {
			if (send.status !== "sending" || !originsEqual(send.origin, origin)) continue;
			pendingSends.set(id, {
				...send,
				stopRequested: { method }
			});
			marked = true;
		}
		return marked;
	}
	function takePendingSend(clientMessageId) {
		const existing = pendingSends.get(clientMessageId);
		if (!existing) return void 0;
		pendingSends.delete(clientMessageId);
		return existing;
	}
	function isAdoptableBlankFailure(send, blankChatId, workspaceId) {
		if (send.origin.kind !== "blank") return false;
		if (send.origin.blankChatId !== blankChatId) return false;
		if (send.status !== "failed" || send.failure?.uncertain === true) return false;
		return (send.workspaceId ?? null) === workspaceId;
	}
	function bindCertainBlankChatFailures(blankChatId, threadId, acceptedTurnId, workspaceId, acceptedOrder) {
		const boundIds = [];
		for (const [id, send] of pendingSends) {
			if (!isAdoptableBlankFailure(send, blankChatId, workspaceId)) continue;
			const precedesThreadTranscript = acceptedOrder === void 0 || send.createdOrder < acceptedOrder ? true : void 0;
			pendingSends.set(id, {
				...send,
				origin: {
					kind: "thread",
					threadId
				},
				knownTurnIdsAtSend: /* @__PURE__ */ new Set([acceptedTurnId]),
				precedesThreadTranscript
			});
			boundIds.push(id);
		}
		if (boundIds.length > 0) blankChatFailuresBound.trigger({
			clientMessageIds: boundIds,
			threadId,
			acceptedTurnId
		});
	}
	function getPendingSend(clientMessageId) {
		return pendingSends.get(clientMessageId);
	}
	function hasPendingSendForOrigin(origin, workspaceId) {
		for (const send of pendingSends.values()) if (originsEqual(send.origin, origin) && (workspaceId === void 0 || (send.workspaceId ?? null) === workspaceId)) return true;
		return false;
	}
	function hasPendingSendForBlankChat(blankChatId, workspaceId) {
		return hasPendingSendForOrigin({
			kind: "blank",
			blankChatId
		}, workspaceId);
	}
	function discardPendingSendsOutsideWorkspace(activeWorkspaceId, excludeClientMessageId) {
		const removed = [];
		for (const [id, send] of pendingSends) {
			if (send.status !== "failed" || id === excludeClientMessageId || (send.workspaceId ?? null) === activeWorkspaceId) continue;
			pendingSends.delete(id);
			removed.push(id);
		}
		return removed;
	}
	const tabBlankChatIds = /* @__PURE__ */ new Map();
	const blankChatTabs = /* @__PURE__ */ new Map();
	let hasAssignedBlankTab = false;
	watch(openTabPaths, (nextOpen, prevOpen) => {
		for (const tabKey of prevOpen.keys()) {
			if (nextOpen.has(tabKey)) continue;
			tabBlankChatIds.delete(tabKey);
			for (const [blankChatId, mappedTabKey] of blankChatTabs) if (mappedTabKey === tabKey) blankChatTabs.delete(blankChatId);
		}
	});
	function setBlankChatIdForTab(tabKey, blankChatId) {
		tabBlankChatIds.set(tabKey, blankChatId);
		blankChatTabs.set(blankChatId, tabKey);
	}
	function tabKeyForBlankChat(blankChatId) {
		return blankChatTabs.get(blankChatId) ?? null;
	}
	function adoptInitialBlankTab(tabKey) {
		if (hasAssignedBlankTab || threadId.value !== null) return;
		if (hasPendingSendForOrigin(currentOrigin())) return;
		if (tabKey === null) return;
		const blankChatId = blankChatIdForTab(tabKey);
		activeBlankChatId.value = blankChatId;
		hasAssignedBlankTab = true;
	}
	function blankChatIdForTab(tabKey) {
		const key = tabKey ?? "";
		const blankChatId = tabBlankChatIds.get(key) ?? `blank:${key}`;
		if (tabKey !== null) blankChatTabs.set(blankChatId, tabKey);
		return blankChatId;
	}
	function advanceBlankChatIdForTab(tabKey) {
		const next = nextBlankChatId();
		const key = tabKey ?? "";
		tabBlankChatIds.set(key, next);
		if (tabKey !== null) blankChatTabs.set(next, tabKey);
		return next;
	}
	function discardFailedPendingSends(origin, workspaceId) {
		const discardedIds = [];
		for (const [id, send] of pendingSends) if (send.status === "failed" && originsEqual(send.origin, origin) && (workspaceId === void 0 || (send.workspaceId ?? null) === workspaceId)) {
			pendingSends.delete(id);
			discardedIds.push(id);
		}
		return discardedIds;
	}
	function updatePendingAttachmentPreview(id, previewUrl) {
		for (const [sendId, send] of pendingSends) {
			if (!send.assetIds?.includes(id)) continue;
			pendingSends.set(sendId, {
				...send,
				sentAttachments: send.sentAttachments.map((item, index) => send.assetIds?.[index] === id ? {
					...item,
					previewUrl
				} : item),
				attachments: send.attachments.map((item, index) => send.assetIds?.[index] === id ? {
					...item,
					previewUrl
				} : item)
			});
		}
	}
	function rememberThreadAttachmentNames(targetThreadId, attachments) {
		if (!attachments?.length) return;
		const names = attachmentNamesByThread.get(targetThreadId) ?? /* @__PURE__ */ new Map();
		for (const attachment of attachments) if (attachment.ref) names.set(attachment.ref, attachment.name);
		attachmentNamesByThread.set(targetThreadId, names);
	}
	function startBackgroundTurn(input) {
		const parsed = parseSkillReferenceText(input.text, input.workflowReferences);
		rememberThreadAttachmentNames(input.threadId, input.attachments);
		const message = createAssistantMessage(input.turnId);
		const transport = createAgentEventTransport(message, (snapshot) => publishMessage(input.turnId, snapshot), (workflowId) => canvasSyncGate(workflowId), () => canvasSyncOutcomeCount(), reportUndeliverableAskData, input.canvasBaseline?.outcomeAtStart);
		for (const evidence of input.canvasBaseline?.evidence ?? []) transport.notifyCanvasCaughtUp(evidence);
		backgroundTurns.set(input.turnId, {
			threadId: input.threadId,
			messageId: input.turnId,
			message,
			transport,
			userText: parsed.text,
			attachments: input.attachments,
			tags: input.tags,
			workflowReferences: parsed.workflowReferences,
			skillReference: parsed.skillReference,
			settled: false,
			tab: input.tab,
			pendingAskIds: []
		});
	}
	function startTurn(turnId, canvasBaseline) {
		if (activeSlot.value) abortActiveTurn();
		const message = createAssistantMessage(turnId);
		const transport = createAgentEventTransport(message, (snapshot) => publishMessage(turnId, snapshot), (workflowId) => canvasSyncGate(workflowId), () => canvasSyncOutcomeCount(), reportUndeliverableAskData, canvasBaseline?.outcomeAtStart);
		for (const evidence of canvasBaseline?.evidence ?? []) transport.notifyCanvasCaughtUp(evidence);
		activeSlot.value = {
			origin: "local",
			turnId,
			index: messages.value.push(message) - 1,
			threadId: threadId.value,
			message,
			transport,
			tab: resolveTurnTab()
		};
	}
	function ingest(event) {
		if (isRetiredAskReplay(event)) return;
		const activeTransport = activeSlot.value?.transport;
		if (activeTransport && event.data.message_id === activeTurnId.value) {
			ingestActiveTurnEvent(event, activeTransport);
			return;
		}
		const eventThreadId = event.data.thread_id;
		if (event.type === "agent_active_tab" && event.data.message_id === void 0) {
			ingestActiveTabEvent(event, eventThreadId);
			return;
		}
		if (eventThreadId === void 0) return;
		ingestBackgroundTurnEvent(event, eventThreadId);
	}
	function isRetiredAskReplay(event) {
		return event.type === "agent_ask" && retiredAsks.get(threadKey(event.data.thread_id))?.has(event.data.ask_id) === true;
	}
	/**
	* A dropped `agent_ask` is the one lost frame with no user-visible symptom:
	* the server parks the turn waiting for an answer, the panel keeps showing
	* whatever it last had, and nothing errors. The only report we have of this
	* class reached us through a feedback form that happened to include a
	* session id, so every `return` that can swallow an ask says so here.
	*
	* Deliberately not a `pushError`: the user cannot act on it, and a notice
	* would replace a silent stall with a stall plus a scary message. This is
	* for the dashboard.
	*/
	function reportUndeliverableAsk(event, reason) {
		if (event.type !== "agent_ask") return;
		reportUndeliverableAskData(event.data, reason);
	}
	function reportUndeliverableAskData(data, reason) {
		undeliverableAskReporter.report(data, reason, {
			hasActiveTurn: activeTurnId.value !== null,
			backgroundTurnCount: backgroundTurns.size,
			activeThreadId: threadId.value,
			activeTurnId: activeTurnId.value
		});
	}
	function ingestActiveTurnEvent(event, activeTransport) {
		if (event.type === "agent_message_done") {
			const tab = activeSlot.value?.tab ?? UNKNOWN_TAB;
			activeTransport.ingest(event);
			settleActiveTurn(activeTransport);
			announceCompletion(tab);
			return;
		}
		activeTransport.ingest(event);
	}
	function settleActiveTurn(activeTransport) {
		const slot = activeSlot.value;
		if (slot?.threadId !== null && slot?.threadId !== void 0) clearSettledAskState({
			threadId: slot.threadId,
			messageId: slot.turnId
		});
		rememberDepartedActiveTurn("settled-turn");
		activeTransport.settle();
		if (slot) syncKnownTurnMessage(slot.threadId, slot.turnId, slot.message);
		const restoredFromSnapshot = recordUnreconciledSnapshotTurn();
		if (activeTransport.hasPendingCanvasSync()) settledActiveTransports.add(activeTransport);
		clearActive();
		if (restoredFromSnapshot) announceReconcilableSnapshotTurn(restoredFromSnapshot);
	}
	function recordUnreconciledSnapshotTurn() {
		const slot = activeSlot.value;
		if (slot === null || slot.threadId === null) return void 0;
		const missedFrames = missedFrameTurnIds.delete(slot.turnId);
		if (slot.origin !== "snapshot" && !missedFrames) return void 0;
		const unreconciled = {
			turn: {
				threadId: slot.threadId,
				messageId: slot.turnId
			},
			messageId: slot.message.id,
			transport: slot.transport,
			announced: false,
			missedFrom: slot.origin === "snapshot" ? "reload" : "reconnect"
		};
		unreconciledSnapshotTurns.set(slot.turnId, unreconciled);
		return unreconciled;
	}
	function announceReconcilableSnapshotTurn(unreconciled) {
		if (unreconciled.announced || unreconciled.transport.hasPendingCanvasSync()) return;
		settledActiveTransports.delete(unreconciled.transport);
		unreconciled.announced = true;
		snapshotTurnSettled.trigger(unreconciled.turn);
	}
	/** Frames may be missing: reconcile the active turn with its stored row. */
	function markActiveTurnMissedFrames() {
		const slot = activeSlot.value;
		if (slot !== null) missedFrameTurnIds.add(slot.turnId);
	}
	function reconcileSettledTurn(turn, persistedParts) {
		const unreconciled = unreconciledSnapshotTurns.get(turn.messageId);
		if (unreconciled === void 0 || !unreconciled.announced) return;
		unreconciledSnapshotTurns.delete(turn.messageId);
		if (persistedParts === void 0 || threadId.value !== turn.threadId) return;
		const index = messages.value.findIndex((message) => message.id === unreconciled.messageId);
		if (index < 0) return;
		const reconciled = { ...messages.value[index] };
		if (unreconciled.missedFrom === "reconnect") finishReconnectedTurn(reconciled, persistedParts);
		else finishSnapshotTurn(reconciled, persistedParts);
		messages.value[index] = reconciled;
		syncKnownTurnMessage(turn.threadId, turn.messageId, reconciled);
	}
	function ingestActiveTabEvent(event, eventThreadId) {
		if (eventThreadId === void 0 || eventThreadId === threadId.value) activeSlot.value?.transport.ingest(event);
		else soleLiveBackgroundTurn(eventThreadId)?.transport.ingest(event);
	}
	function ingestBackgroundTurnEvent(event, eventThreadId) {
		const eventMessageId = event.data.message_id;
		const entry = eventMessageId === void 0 ? void 0 : backgroundTurns.get(eventMessageId);
		if (!entry || entry.threadId !== eventThreadId) {
			const reason = eventMessageId === void 0 ? void 0 : departedTurns.get(departedTurnKey(eventThreadId, eventMessageId));
			if (reason) reportUndeliverableAsk(event, reason);
			return;
		}
		if (event.type === "agent_message_done") {
			if (entry.settled) return;
			clearSettledAskState({
				threadId: entry.threadId,
				messageId: entry.messageId
			});
			entry.transport.ingest(event);
			entry.transport.settle();
			syncKnownTurnMessage(entry.threadId, entry.messageId, entry.message);
			updateBackgroundTurn(entry.messageId, { settled: true });
			announceCompletion(entry.tab);
			return;
		}
		entry.transport.ingest(event);
	}
	function setCanvasSyncGate(gate, outcomeCount = () => 0) {
		canvasSyncGate = gate;
		canvasSyncOutcomeCount = outcomeCount;
	}
	function recordPendingSendCanvasEvidence(evidence) {
		for (const send of pendingSends.values()) {
			if (send.status !== "sending" || send.canvasOutcomeAtStart === void 0) continue;
			send.canvasEvidence ??= [];
			if (send.canvasEvidence.length >= 256) send.canvasEvidence.shift();
			send.canvasEvidence.push(evidence);
		}
	}
	function notifyCanvasCaughtUp(evidence) {
		if (evidence !== void 0) recordPendingSendCanvasEvidence(evidence);
		activeSlot.value?.transport.notifyCanvasCaughtUp(evidence);
		for (const settledTransport of settledActiveTransports) {
			settledTransport.notifyCanvasCaughtUp(evidence);
			if (!settledTransport.hasPendingCanvasSync()) settledActiveTransports.delete(settledTransport);
		}
		for (const entry of backgroundTurns.values()) entry.transport.notifyCanvasCaughtUp(evidence);
	}
	function abortActiveTurn() {
		const slot = activeSlot.value;
		if (!slot) return;
		rememberDepartedActiveTurn("no-live-turn");
		slot.transport.settle();
		slot.transport.dispose();
		syncKnownTurnMessage(slot.threadId, slot.turnId, slot.message);
		clearActive();
	}
	function stashActiveTurn() {
		const slot = activeSlot.value;
		if (!slot) return;
		if (slot.threadId === null) {
			abortActiveTurn();
			return;
		}
		syncKnownTurnMessage(slot.threadId, slot.turnId, slot.message);
		backgroundTurns.set(slot.turnId, {
			threadId: slot.threadId,
			messageId: slot.turnId,
			message: slot.message,
			transport: slot.transport,
			userText: userTexts.value.get(slot.message.id),
			attachments: userAttachments.value.get(slot.message.id),
			tags: userTags.value.get(slot.message.id),
			workflowReferences: userWorkflowReferences.value.get(slot.message.id),
			skillReference: userSkillReferences.value.get(slot.message.id),
			settled: false,
			tab: slot.tab,
			pendingAskIds: pendingAskIdsOf(slot.message)
		});
		clearActive();
	}
	function resumeBackgroundTurn() {
		const resumable = backgroundTurnToResume();
		if (!resumable) return;
		const { entry, resumedThreadId } = resumable;
		backgroundTurns.delete(entry.messageId);
		replaceSnapshotWithBackgroundTurn(entry, resumedThreadId);
	}
	function backgroundTurnToResume() {
		const resumedThreadId = threadId.value;
		if (resumedThreadId === null) return void 0;
		const entry = latestBackgroundTurn(resumedThreadId);
		if (!entry) return void 0;
		const slot = activeSlot.value;
		if (slot !== null && slot.origin !== "snapshot") {
			if (slot.threadId === resumedThreadId) return void 0;
			stashActiveTurn();
		}
		return {
			entry,
			resumedThreadId
		};
	}
	function replaceSnapshotWithBackgroundTurn(entry, resumedThreadId) {
		const unmatchedSnapshotId = abortUnmatchedSnapshot();
		const persistedMessageId = hydratedTurnIds.get(entry.messageId);
		const demotedSnapshotId = demotedSnapshotByStash.get(entry.messageId);
		const kept = messages.value.filter((message) => (message.id !== entry.message.id || message.id === demotedSnapshotId) && message.id !== unmatchedSnapshotId);
		const replacedIndex = removeHydratedCopy(entry, kept);
		if (retirePersistedBackgroundTurn(entry, replacedIndex !== void 0)) return;
		if (persistedMessageId !== void 0) entry.message.id = persistedMessageId;
		restoreBackgroundUserText(entry);
		const index = replacedIndex ?? kept.length;
		kept.splice(index, 0, entry.message);
		restoredBackgroundMessageIds.add(entry.messageId);
		messages.value = kept;
		if (entry.settled) {
			retireBackgroundTurn(entry);
			return;
		}
		claimSlotForBackgroundTurn(entry, index, resumedThreadId);
	}
	function abortUnmatchedSnapshot() {
		const slot = activeSlot.value;
		if (slot?.origin !== "snapshot") return void 0;
		const snapshotId = slot.message.id;
		abortActiveTurn();
		userTexts.value.delete(snapshotId);
		return snapshotId;
	}
	function claimSlotForBackgroundTurn(entry, index, resumedThreadId) {
		activeSlot.value = {
			origin: "background",
			turnId: entry.messageId,
			index,
			threadId: resumedThreadId,
			message: entry.message,
			transport: entry.transport,
			tab: entry.tab
		};
	}
	/**
	* Whether the hydrated transcript already shows this settled turn, so the
	* entry has nothing left to contribute but the transport it is about to
	* hand over.
	*/
	function persistedCopyOutlivesEntry(entry, poppedHydratedCopy) {
		return entry.settled && !poppedHydratedCopy && hydratedMessageIds.has(entry.messageId);
	}
	function retirePersistedBackgroundTurn(entry, poppedHydratedCopy) {
		if (!persistedCopyOutlivesEntry(entry, poppedHydratedCopy)) return false;
		retireBackgroundTurn(entry);
		return true;
	}
	function retireBackgroundTurn(entry) {
		rememberDepartedTurn(entry.threadId, entry.messageId, "settled-turn");
		entry.transport.dispose();
		revokeUnownedBlobPreviews(entry.attachments, collectOwnedBlobPreviews(true));
	}
	function latestBackgroundTurn(backgroundThreadId) {
		let latest;
		for (const entry of backgroundTurns.values()) if (entry.threadId === backgroundThreadId) latest = entry;
		return latest;
	}
	/**
	* `agent_active_tab` is the one event whose `message_id` is optional, so an
	* unkeyed frame on a thread holding several live turns names no sender.
	* Insertion order is not that identity, and the frame is not inert on the
	* turn it lands in: `handleActiveTabEvent` closes the open text part, so
	* the next delta starts a second one, and it clears the thinking
	* indicator. A guess therefore fragments an unrelated live transcript and
	* misfiles the link. Dropping costs one tabLink on a thread off screen.
	*/
	function soleLiveBackgroundTurn(backgroundThreadId) {
		let sole;
		for (const entry of backgroundTurns.values()) {
			if (entry.threadId !== backgroundThreadId || entry.settled) continue;
			if (sole) return void 0;
			sole = entry;
		}
		return sole;
	}
	function setIfNonEmpty(target, id, items) {
		if (items?.length) target.set(id, items);
	}
	function addBlobPreviews(attachments, target) {
		for (const { previewUrl } of attachments ?? []) if (previewUrl?.startsWith("blob:")) target.add(previewUrl);
	}
	function collectOwnedBlobPreviews(includeUserAttachments) {
		const owned = /* @__PURE__ */ new Set();
		if (includeUserAttachments) for (const attachments of userAttachments.value.values()) addBlobPreviews(attachments, owned);
		for (const send of pendingSends.values()) {
			addBlobPreviews(send.attachments, owned);
			addBlobPreviews(send.sentAttachments, owned);
		}
		for (const entry of backgroundTurns.values()) addBlobPreviews(entry.attachments, owned);
		for (const known of knownChats.values()) for (const turn of known.localTurns) addBlobPreviews(turn.attachments, owned);
		return owned;
	}
	function revokeUnownedBlobPreviews(attachments, owned) {
		for (const { previewUrl } of attachments ?? []) if (previewUrl?.startsWith("blob:") && !owned.has(previewUrl)) URL.revokeObjectURL(previewUrl);
	}
	function restoreBackgroundUserText(entry) {
		const id = entry.message.id;
		if (entry.userText === void 0) {
			revokeUnownedBlobPreviews(entry.attachments, collectOwnedBlobPreviews(true));
			return;
		}
		if (!userTexts.value.has(id)) userTexts.value.set(id, entry.userText);
		if (!userAttachments.value.has(id)) setIfNonEmpty(userAttachments.value, id, entry.attachments);
		else revokeUnownedBlobPreviews(entry.attachments, collectOwnedBlobPreviews(true));
		if (!userTags.value.has(id)) setIfNonEmpty(userTags.value, id, entry.tags);
		if (!userWorkflowReferences.value.has(id)) setIfNonEmpty(userWorkflowReferences.value, id, entry.workflowReferences);
		if (entry.skillReference && !userSkillReferences.value.has(id)) userSkillReferences.value.set(id, entry.skillReference);
	}
	function removeHydratedCopy(entry, kept) {
		const demotedSnapshotId = demotedSnapshotByStash.get(entry.messageId);
		demotedSnapshotByStash.delete(entry.messageId);
		if (demotedSnapshotId !== void 0) {
			const index = kept.findIndex((message) => message.id === demotedSnapshotId);
			if (index !== -1) {
				kept.splice(index, 1);
				userTexts.value.delete(demotedSnapshotId);
				return index;
			}
		}
		if (kept.length !== messages.value.length) return void 0;
		const last = kept.at(-1);
		if (!last || hydratedAssistantTurnIds.has(last.id) || restoredBackgroundMessageIds.has(last.id)) return void 0;
		if (entry.userText === void 0 || userTexts.value.get(last.id) !== entry.userText) return void 0;
		const index = kept.length - 1;
		kept.pop();
		userTexts.value.delete(last.id);
		return index;
	}
	function settleBackgroundTurn(turnId) {
		const entry = backgroundTurns.get(turnId);
		if (entry) {
			rememberDepartedTurn(entry.threadId, entry.messageId, "settled-turn");
			entry.transport.settle();
			entry.transport.dispose();
			syncKnownTurnMessage(entry.threadId, entry.messageId, entry.message);
			backgroundTurns.delete(entry.messageId);
			revokeUnownedBlobPreviews(entry.attachments, collectOwnedBlobPreviews(true));
			return entry.messageId;
		}
		return null;
	}
	function dropBackgroundTurns() {
		const discarded = Array.from(backgroundTurns.values());
		for (const entry of discarded) {
			rememberDepartedTurn(entry.threadId, entry.messageId, entry.settled ? "settled-turn" : "no-live-turn");
			entry.transport.settle();
			entry.transport.dispose();
		}
		backgroundTurns.clear();
		const owned = collectOwnedBlobPreviews(true);
		for (const entry of discarded) revokeUnownedBlobPreviews(entry.attachments, owned);
	}
	function dropBackgroundTurnsForThread(targetThreadId) {
		for (const [turnId, entry] of backgroundTurns) {
			if (entry.threadId !== targetThreadId) continue;
			rememberDepartedTurn(entry.threadId, entry.messageId, entry.settled ? "settled-turn" : "no-live-turn");
			entry.transport.settle();
			entry.transport.dispose();
			backgroundTurns.delete(turnId);
		}
	}
	function dropPendingSendsForThread(targetThreadId) {
		const removedIds = [];
		for (const [sendId, send] of pendingSends) if (send.origin.kind === "thread" && send.origin.threadId === targetThreadId) {
			pendingSends.delete(sendId);
			removedIds.push(sendId);
		}
		return removedIds;
	}
	function dropTurnsForThread(targetThreadId) {
		if (activeSlot.value?.threadId === targetThreadId) abortActiveTurn();
		dropBackgroundTurnsForThread(targetThreadId);
		const removedPendingSendIds = dropPendingSendsForThread(targetThreadId);
		discardAskState(targetThreadId);
		return removedPendingSendIds;
	}
	function liveTurns() {
		const background = Array.from(backgroundTurns.values()).filter((entry) => !entry.settled).map((entry) => ({
			threadId: entry.threadId,
			messageId: entry.messageId
		}));
		const slot = activeSlot.value;
		if (slot === null || slot.threadId === null) return background;
		return [{
			threadId: slot.threadId,
			messageId: slot.turnId
		}, ...background];
	}
	function liveTurnSkillState(turn) {
		const slot = activeSlot.value;
		if (slot?.threadId === turn.threadId && slot.turnId === turn.messageId) return {
			message: slot.message,
			skillReference: userSkillReferences.value.get(slot.message.id)
		};
		const entry = backgroundTurns.get(turn.messageId);
		return entry?.threadId === turn.threadId && !entry.settled ? entry : void 0;
	}
	function turnUsesSkill(turn) {
		const live = liveTurnSkillState(turn);
		return live !== void 0 && (live.skillReference !== void 0 || live.message.parts.some(isLoadSkillPart));
	}
	function settleTurn(turn, persistedParts, ending = "completed") {
		const slot = activeSlot.value;
		if (slot !== null && turn.threadId === slot.threadId && turn.messageId === slot.turnId) {
			clearSettledAskState(turn);
			finishActiveTurn(slot, persistedParts, missedFrameTurnIds.has(slot.turnId));
			rememberDepartedActiveTurn("settled-turn");
			slot.transport.settle();
			slot.transport.dispose();
			syncKnownTurnMessage(turn.threadId, turn.messageId, slot.message);
			clearActive();
			finalizeSettledTurn(turn.threadId, slot.tab, ending);
			return;
		}
		const entry = backgroundTurns.get(turn.messageId);
		if (!entry || entry.messageId !== turn.messageId || entry.settled) return;
		clearSettledAskState(turn);
		finishWithPersistedParts(entry.message, persistedParts);
		entry.transport.settle();
		syncKnownTurnMessage(turn.threadId, turn.messageId, entry.message);
		updateBackgroundTurn(entry.messageId, { settled: true });
		finalizeSettledTurn(turn.threadId, entry.tab, ending);
	}
	function finalizeSettledTurn(turnThreadId, tab, ending) {
		if (!threadHasLiveTurn(turnThreadId)) clearSettledAskState(turnThreadId);
		if (ending === "completed") announceCompletion(tab);
	}
	function departedTurnKey(threadId, messageId) {
		return `${threadId}\u0000${messageId}`;
	}
	function rememberDepartedTurn(departedThreadId, messageId, reason) {
		const key = departedTurnKey(departedThreadId, messageId);
		departedTurns.delete(key);
		departedTurns.set(key, reason);
		if (departedTurns.size <= MAX_DEPARTED_TURNS) return;
		const oldestKey = departedTurns.keys().next().value;
		if (oldestKey !== void 0) departedTurns.delete(oldestKey);
	}
	function rememberDepartedActiveTurn(reason) {
		const slot = activeSlot.value;
		if (slot === null || slot.threadId === null) return;
		rememberDepartedTurn(slot.threadId, slot.turnId, reason);
	}
	/**
	* The mutable message a live turn is written into, not the snapshot copy
	* in `messages`: transports emit snapshots, so only this object carries
	* parts applied since the last emit.
	*/
	function liveTurnMessage(turn) {
		const slot = activeSlot.value;
		if (slot !== null && turn.threadId === slot.threadId && turn.messageId === slot.turnId) return slot.message;
		const entry = backgroundTurns.get(turn.messageId);
		if (!entry || entry.threadId !== turn.threadId || entry.messageId !== turn.messageId || entry.settled) return null;
		return entry.message;
	}
	function liveTurnMessageId(turn) {
		return liveTurnMessage(turn)?.id ?? null;
	}
	function reconcileApprovalParts(turn, pendingAskId, protectedAskIds = /* @__PURE__ */ new Set()) {
		const message = liveTurnMessage(turn);
		if (message === null) return [];
		const stale = message.parts.flatMap((part) => {
			if (!isOpenAskPart(part)) return [];
			const askId = askIdOf(part);
			return askId !== void 0 && (pendingAskId === void 0 || askId !== pendingAskId) && !protectedAskIds.has(askId) && submittedAskAnswer(askId) === void 0 && !answeringAskIds.value.has(askId) ? [askId] : [];
		});
		for (const askId of stale) retireAsk(askId, { status: "retired" }, turn.threadId, false, turn.messageId);
		return stale;
	}
	/**
	* Whether this turn is already showing `askId`. Turn recovery asks before
	* re-delivering an ask off a persisted row: the card a hydrate drew is on
	* screen without the session's ask ledger ever having seen a frame for
	* it, and only this catches that one. Reads the mutable message, so it
	* answers for the current moment and takes no reactive dependency.
	*/
	function isApprovalShown(turn, askId) {
		return liveTurnMessage(turn)?.parts.some((part) => part.type === "runApproval" && part.askId === askId) ?? false;
	}
	function isAskShown(turn, askId) {
		return liveTurnMessage(turn)?.parts.some((part) => isOpenAskPart(part) && askIdOf(part) === askId) ?? false;
	}
	function hasApprovalShown(turn) {
		return liveTurnMessage(turn)?.parts.some((part) => isOpenAskPart(part)) ?? false;
	}
	function clearActive() {
		activeSlot.value = null;
		missedFrameTurnIds.clear();
	}
	function disposeActiveAndSettledTransports() {
		activeSlot.value?.transport.dispose();
		for (const settledTransport of settledActiveTransports) settledTransport.dispose();
		settledActiveTransports.clear();
	}
	function revokeDetachedPreviews(turns) {
		const dropped = /* @__PURE__ */ new Set();
		for (const turn of turns) addBlobPreviews(turn.attachments, dropped);
		if (dropped.size === 0) return;
		const owned = collectOwnedBlobPreviews(true);
		for (const url of dropped) if (!owned.has(url)) URL.revokeObjectURL(url);
	}
	function dropAttachmentPreviews() {
		const owned = collectOwnedBlobPreviews(false);
		for (const attachments of userAttachments.value.values()) revokeUnownedBlobPreviews(attachments, owned);
		userAttachments.value = /* @__PURE__ */ new Map();
	}
	function discardAskState(owner) {
		retiredAsks.delete(owner);
		retirementTurnAliases.delete(owner);
		provisionalRetiredAsks.delete(owner);
		for (const [askId, watchdog] of askRetirementWatchdogs) if (watchdog.owner === owner) clearAskRetirementWatchdog(askId);
		for (const [askId, submitted] of submittedAskAnswers) {
			if (submitted.owner !== owner) continue;
			clearAskResolutionReportWatchdog(askId);
			submittedAskAnswers.delete(askId);
			setAskAnswering(askId, false);
		}
	}
	function reset(options = {}) {
		const { discardCurrentThread = false, blankChatId } = typeof options === "string" ? { blankChatId: options } : options;
		unreconciledSnapshotTurns.clear();
		disposeActiveAndSettledTransports();
		if (discardCurrentThread && threadId.value !== null) discardAskState(threadId.value);
		discardDetachedAskState();
		messages.value = [];
		userTexts.value = /* @__PURE__ */ new Map();
		userTags.value = /* @__PURE__ */ new Map();
		userWorkflowReferences.value = /* @__PURE__ */ new Map();
		userSkillReferences.value = /* @__PURE__ */ new Map();
		historySkillNames.value = [];
		latestWorkflowId.value = void 0;
		resolvedPaywallIds.value = /* @__PURE__ */ new Set();
		dropAttachmentPreviews();
		attachmentNamesByThread.clear();
		activeBlankChatId.value = blankChatId ?? nextBlankChatId();
		threadId.value = null;
		hasAssignedBlankTab = true;
		forgetAllApprovals();
		hydratedMessageIds = /* @__PURE__ */ new Set();
		hydratedTurnIds = /* @__PURE__ */ new Map();
		hydratedAssistantTurnIds = /* @__PURE__ */ new Set();
		demotedSnapshotByStash.clear();
		restoredBackgroundMessageIds.clear();
		reportedPaywallImpressions.clear();
		undeliverableAskReporter.reset();
		departedTurns.clear();
		displayedTurnServerIds.clear();
		clearActive();
	}
	function reapplyRetiredAsks(transcript) {
		const retiredResolutions = new Map([...retiredAsksFor()].map(([askId, retired]) => [askId, retired.resolution]));
		const provisional = provisionalRetiredAsksFor();
		const provisionalResolutions = new Map([...provisional].map(([askId, retired]) => [askId, retired.resolution]));
		for (const message of transcript.messages) {
			message.parts = retireKnownAskParts(message.parts, retiredResolutions);
			message.parts = retireKnownAskParts(message.parts, provisionalResolutions);
		}
	}
	function extractHydratedUserTurns(transcript) {
		const userTurns = [];
		for (const [turnId, text] of transcript.userTexts) userTurns.push({
			turnId,
			text,
			skillName: transcript.userSkillReferences.get(turnId)?.name,
			attachmentCount: transcript.userAttachments.get(turnId)?.length ?? 0
		});
		return userTurns;
	}
	function findMatchingPersistedTurnId(send, userTurns, claimedTurns) {
		const known = send.knownTurnIdsAtSend;
		if (known === void 0) return void 0;
		const expected = {
			text: send.text,
			skillName: send.skillReference?.name,
			workflowReferences: send.workflowReferences,
			attachmentCount: send.attachments.length
		};
		for (const turn of userTurns) {
			if (claimedTurns.has(turn.turnId) || known.has(turn.turnId)) continue;
			if (matchesHydratedUserTurn(expected, turn)) return turn.turnId;
		}
	}
	function isUncertainFailedThreadSend(send, activeThreadId) {
		return send.status === "failed" && send.failure?.uncertain === true && send.origin.kind === "thread" && send.origin.threadId === activeThreadId;
	}
	function reconcileFailedPendingSendsWithTranscript(activeThreadId, userTurns) {
		const claimedTurns = /* @__PURE__ */ new Set();
		const reconciledIds = [];
		for (const [id, send] of pendingSends) {
			if (!isUncertainFailedThreadSend(send, activeThreadId)) continue;
			const matchedTurnId = findMatchingPersistedTurnId(send, userTurns, claimedTurns);
			if (matchedTurnId === void 0) continue;
			claimedTurns.add(matchedTurnId);
			pendingSends.delete(id);
			reconciledIds.push(id);
		}
		if (reconciledIds.length > 0) pendingSendsReconciled.trigger(reconciledIds);
	}
	function restoreReportedCredits(history, restored) {
		if (reportedTurnCredits.size === 0) return;
		const byTurnId = new Map(restored.map((message) => [message.id, message]));
		for (const row of history) {
			if (row.role !== "assistant") continue;
			const credits = reportedTurnCredits.get(toTurnId(row.id));
			if (credits === void 0) continue;
			const message = byTurnId.get(row.turn_id);
			if (message !== void 0 && message.creditsUsed === void 0) message.creditsUsed = credits;
		}
	}
	function hydrate(history, options) {
		const replacedSlot = activeSlot.value;
		if (replacedSlot) rememberDepartedActiveTurn("no-live-turn");
		unreconciledSnapshotTurns.clear();
		displayedTurnServerIds.clear();
		disposeActiveAndSettledTransports();
		clearActive();
		const transcript = normalizeAgentTranscript(history);
		reapplyRetiredAsks(transcript);
		restoreReportedCredits(history, transcript.messages);
		messages.value = transcript.messages;
		resolvedPaywallIds.value = /* @__PURE__ */ new Set();
		userTexts.value = transcript.userTexts;
		userTags.value = /* @__PURE__ */ new Map();
		userWorkflowReferences.value = transcript.userWorkflowReferences;
		userSkillReferences.value = transcript.userSkillReferences;
		historySkillNames.value = [...new Set([...transcript.userSkillReferences.values()].map(({ name }) => name))];
		latestWorkflowId.value = transcript.latestWorkflowId;
		hydratedMessageIds = transcript.rowIds;
		hydratedTurnIds = new Map(history.filter((row) => row.role === "assistant").map((row) => [row.id, toTurnId(row.turn_id)]));
		hydratedAssistantTurnIds = transcript.assistantTurnIds;
		demotedSnapshotByStash.clear();
		restoredBackgroundMessageIds.clear();
		dropAttachmentPreviews();
		const rememberedNames = threadId.value === null ? void 0 : attachmentNamesByThread.get(threadId.value);
		userAttachments.value = new Map([...transcript.userAttachments].map(([turnId, attachments]) => [turnId, attachments.map((attachment) => {
			const name = attachment.ref && attachment.name === attachment.ref ? rememberedNames?.get(attachment.ref) : void 0;
			return name === void 0 ? attachment : {
				...attachment,
				name
			};
		})]));
		if (threadId.value !== null) {
			const userTurns = extractHydratedUserTurns(transcript);
			reconcileFailedPendingSendsWithTranscript(threadId.value, userTurns);
			transcriptHydrated.trigger({
				threadId: threadId.value,
				userTurns
			});
		}
		const pending = unstashedLiveTurn(transcript);
		if (pending && options?.skipSnapshotTurns?.has(pending.messageId)) settleLiveMessage(pending.message);
		else if (pending) activeSlot.value = {
			origin: "snapshot",
			turnId: pending.messageId,
			index: messages.value.indexOf(pending.message),
			threadId: threadId.value,
			message: pending.message,
			transport: createAgentEventTransport(pending.message, (snapshot) => publishMessage(pending.messageId, snapshot), (workflowId) => canvasSyncGate(workflowId), () => canvasSyncOutcomeCount(), reportUndeliverableAskData),
			tab: replacedSlot !== null && replacedSlot.turnId === pending.messageId ? replacedSlot.tab : resolveTurnTab()
		};
		if (threadId.value !== null) {
			retainHydratedRetirementAliases(threadId.value);
			pruneRetiredAsks(threadId.value);
		}
	}
	/**
	* The transcript's live turn, unless a stashed background turn already
	* owns that same turn. The stash kept the turn's parts and never stopped
	* receiving frames, so letting the server's snapshot take the active slot
	* would route the rest of the stream to the wrong copy and leave
	* `resumeBackgroundTurn` restoring an entry that never saw its own
	* `agent_message_done` -- a turn stuck running for good.
	*
	* Demoted rather than merely skipped: the snapshot stays on screen when
	* its row id differs from the stash's, and a second live-looking row is
	* exactly what the caller is hydrating to get rid of. No lookup at resume
	* can pair the two, since the stash is keyed by row id and the snapshot
	* by `turn_id`; `removeHydratedCopy`'s tail branch cannot either, because
	* a snapshot's id is always in `hydratedAssistantTurnIds`. So the pairing
	* is recorded here, at the one point ownership is established, as
	* `demotedSnapshotByStash`. The resume
	* reads it to drop the snapshot and seat the stash at that same index,
	* leaving one row where a duplicate used to render until settlement.
	*/
	function unstashedLiveTurn(transcript) {
		const pending = transcript.pending;
		if (!pending) return void 0;
		const owner = [...backgroundTurns.values()].find((stashed) => stashed.threadId === threadId.value && (stashed.messageId === pending.messageId || stashed.message.id === pending.message.id));
		if (!owner) return pending;
		demotedSnapshotByStash.set(owner.messageId, pending.message.id);
		settleLiveMessage(pending.message);
	}
	function pendingSendEntry(send) {
		return {
			id: toTurnId(send.clientMessageId),
			role: "user",
			text: send.text,
			attachments: send.attachments,
			tags: send.tags,
			workflowReferences: send.workflowReferences,
			...send.skillReference ? { skillReference: send.skillReference } : {},
			pending: {
				clientMessageId: send.clientMessageId,
				status: send.status,
				failure: send.failure,
				...send.failure?.kind === "paywall" ? { paywallResolved: send.paywallResolved === true } : {}
			}
		};
	}
	const entries = computed(() => {
		const pending = pendingSendsForCurrentChat.value;
		const preceding = pending.filter(({ precedesThreadTranscript }) => precedesThreadTranscript === true);
		const trailing = pending.filter(({ precedesThreadTranscript }) => precedesThreadTranscript !== true);
		return [
			...preceding.map(pendingSendEntry),
			...messages.value.flatMap((recordedMessage) => {
				const isPaywallResolved = resolvedPaywallIds.value.has(recordedMessage.id);
				const message = isPaywallResolved ? {
					...recordedMessage,
					parts: recordedMessage.parts.filter((part) => part.type !== "paywall")
				} : recordedMessage;
				const text = userTexts.value.get(message.id);
				const skillReference = userSkillReferences.value.get(message.id);
				const assistantEntries = isPaywallResolved && message.parts.length === 0 ? [] : [message];
				if (text === void 0) return assistantEntries;
				return [{
					id: message.id,
					role: "user",
					text,
					attachments: userAttachments.value.get(message.id),
					tags: userTags.value.get(message.id),
					workflowReferences: userWorkflowReferences.value.get(message.id),
					...skillReference ? { skillReference } : {}
				}, ...assistantEntries];
			}),
			...trailing.map(pendingSendEntry)
		];
	});
	const activeMessage = computed(() => activeSlot.value === null ? null : messages.value[activeSlot.value.index]);
	/**
	* PM-1658: whether the live turn still owns this ask, i.e. whether an
	* `agent_ask_resolved` frame for it has a transport to route through.
	* False once a socket drop or a newer turn has detached the message the
	* card sits on — which is when a caller has to resolve it itself.
	*/
	function activeTurnOwnsAsk(askId) {
		return activeMessage.value?.parts.some((part) => isPendingAskPart(part) && part.askId === askId) ?? false;
	}
	function askKind(askId) {
		for (const message of messages.value) {
			const part = message.parts.find((candidate) => isPendingAskPart(candidate) && candidate.askId === askId);
			if (part?.type === "runApproval" || part?.type === "askUser" || part?.type === "deleteApproval") return part.type;
		}
	}
	const activeMessageId = computed(() => activeMessage.value?.id ?? null);
	const isStreaming = computed(() => activeMessage.value?.streaming ?? false);
	function awaitsAnswer(pendingAskIds) {
		return pendingAskIds.some((askId) => !answeringAskIds.value.has(askId));
	}
	const activeTurnTabPath = computed(() => {
		const slot = activeSlot.value;
		return slot !== null && isStreaming.value ? openPathOf(slot.tab) : null;
	});
	const activeTurnAwaitsAnswer = computed(() => activeMessage.value ? awaitsAnswer(pendingAskIdsOf(activeMessage.value)) : false);
	const awaitingApproval = computed(() => isStreaming.value && activeTurnAwaitsAnswer.value || [...backgroundTurns.values()].some(({ settled, pendingAskIds }) => !settled && awaitsAnswer(pendingAskIds)));
	const pendingAskIds = computed(() => [...isStreaming.value && activeMessage.value ? pendingAskIdsOf(activeMessage.value) : [], ...[...backgroundTurns.values()].flatMap(({ settled, pendingAskIds }) => settled ? [] : pendingAskIds)]);
	/** The server's answer deadline (epoch ms) for a pending ask, when it sent one. */
	function askExpiresAtMs(askId) {
		const messages = [...activeMessage.value ? [activeMessage.value] : [], ...[...backgroundTurns.values()].map(({ message }) => message)];
		for (const message of messages) {
			const expiresAtMs = askExpiresAtMsOf(message.parts, askId);
			if (expiresAtMs !== void 0) return expiresAtMs;
		}
	}
	const turnTabs = computed(() => {
		const activePath = activeTurnTabPath.value;
		const background = [...backgroundTurns.values()].flatMap(({ settled, tab, pendingAskIds }) => {
			const path = settled ? null : openPathOf(tab);
			return path === null ? [] : [{
				path,
				awaitingApproval: awaitsAnswer(pendingAskIds)
			}];
		});
		const live = activePath === null ? background : [{
			path: activePath,
			awaitingApproval: activeTurnAwaitsAnswer.value
		}, ...background];
		const sending = pendingSendTurnTabs(new Set(live.map(({ path }) => path)));
		return sending.length === 0 ? live : [...live, ...sending];
	});
	const knownChats = /* @__PURE__ */ new Map();
	function threadHasLiveTurn(id) {
		if (activeSlot.value?.threadId === id) return true;
		for (const entry of backgroundTurns.values()) if (entry.threadId === id && !entry.settled) return true;
		return false;
	}
	function evictKnownChatEntries(protectedId, includeLive, evicted) {
		for (const [oldest, oldestState] of knownChats) {
			if (knownChats.size <= KEPT_KNOWN_CHATS) break;
			if (oldest === protectedId) continue;
			if (!includeLive && threadHasLiveTurn(oldest)) continue;
			knownChats.delete(oldest);
			evicted.push(...oldestState.localTurns);
		}
	}
	function touchKnownChatEntry(id, state) {
		knownChats.delete(id);
		knownChats.set(id, state);
		const evicted = [];
		evictKnownChatEntries(id, false, evicted);
		evictKnownChatEntries(id, true, evicted);
		if (evicted.length > 0) revokeDetachedPreviews(evicted);
	}
	function liveOrInitialTurnMessage(turnId) {
		if (activeSlot.value?.turnId === turnId) return activeSlot.value.message;
		return backgroundTurns.get(turnId)?.message ?? createAssistantMessage(turnId);
	}
	function upsertLocalTurn(known, turn) {
		const index = known.localTurns.findIndex((existing) => existing.turnId === turn.turnId);
		if (index === -1) {
			known.localTurns.push(turn);
			return;
		}
		const replaced = known.localTurns[index];
		known.localTurns[index] = turn;
		return replaced;
	}
	function recordAcceptedTurn(input) {
		let known = knownChats.get(input.threadId);
		if (!known && !input.createdHere) return;
		known ??= {
			createdHere: true,
			fetchedFromServer: false,
			version: 0,
			baseHistory: [],
			latestWorkflowId: input.workflowId,
			localTurns: []
		};
		known.version += 1;
		if (input.workflowId !== void 0) known.latestWorkflowId = input.workflowId;
		const prompt = parseSkillReferenceText(input.text, input.workflowReferences);
		const replaced = upsertLocalTurn(known, {
			turnId: input.turnId,
			clientMessageId: input.clientMessageId,
			userText: prompt.text,
			attachments: input.attachments,
			tags: input.tags,
			workflowReferences: input.workflowReferences?.length ? prompt.workflowReferences : void 0,
			skillReference: prompt.skillReference,
			message: snapshotMessage(liveOrInitialTurnMessage(input.turnId))
		});
		touchKnownChatEntry(input.threadId, known);
		if (replaced) revokeDetachedPreviews([replaced]);
	}
	function syncKnownTurnMessage(turnThreadId, turnId, message) {
		if (!turnThreadId) return;
		const local = knownChats.get(turnThreadId)?.localTurns.find((turn) => turn.turnId === turnId);
		if (local) local.message = snapshotMessage(message);
	}
	function bumpKnownChatVersion(id) {
		const known = knownChats.get(id);
		if (known) known.version += 1;
	}
	function knownChatVersion(id) {
		return knownChats.get(id)?.version ?? 0;
	}
	function isKnownChat(id) {
		return knownChats.has(id);
	}
	function hasKnownLocalTurn(id, turnId) {
		return knownChats.get(id)?.localTurns.some((turn) => turn.turnId === turnId) ?? false;
	}
	function isKnownChatSettledFromServer(id) {
		const known = knownChats.get(id);
		return known !== void 0 && known.fetchedFromServer && known.localTurns.length === 0;
	}
	function normalizedMessageCopy(message, turnId, settle) {
		const copy = settle ? settledCopyOf(message) : snapshotMessage(message);
		copy.id = turnId;
		return copy;
	}
	function liveTurnsAsLocalSnapshots(id) {
		const snapshots = [];
		const seen = /* @__PURE__ */ new Set();
		const slot = activeSlot.value;
		if (slot?.threadId === id && slot.origin !== "snapshot") {
			seen.add(slot.turnId);
			const displayId = slot.message.id;
			snapshots.push({
				turnId: slot.turnId,
				userText: userTexts.value.get(displayId) ?? userTexts.value.get(slot.turnId),
				attachments: userAttachments.value.get(displayId) ?? userAttachments.value.get(slot.turnId),
				tags: userTags.value.get(displayId) ?? userTags.value.get(slot.turnId),
				workflowReferences: userWorkflowReferences.value.get(displayId) ?? userWorkflowReferences.value.get(slot.turnId),
				skillReference: userSkillReferences.value.get(displayId) ?? userSkillReferences.value.get(slot.turnId),
				message: normalizedMessageCopy(slot.message, slot.turnId, false)
			});
		}
		for (const entry of backgroundTurns.values()) {
			if (entry.threadId !== id || seen.has(entry.messageId)) continue;
			seen.add(entry.messageId);
			snapshots.push({
				turnId: entry.messageId,
				userText: entry.userText,
				attachments: entry.attachments,
				tags: entry.tags,
				workflowReferences: entry.workflowReferences,
				skillReference: entry.skillReference,
				message: normalizedMessageCopy(entry.message, entry.messageId, false)
			});
		}
		return snapshots;
	}
	function expandSendKnownTurnIds(send, serverTurnToLocal) {
		const known = send.knownTurnIdsAtSend;
		if (known === void 0) return;
		let expanded;
		for (const [serverTurnId, localTurnId] of serverTurnToLocal) if (known.has(localTurnId) && !known.has(serverTurnId)) {
			expanded ??= new Set(known);
			expanded.add(serverTurnId);
		}
		if (expanded !== void 0) send.knownTurnIdsAtSend = expanded;
	}
	function aliasKnownPendingSendTurns(id, serverTurnToLocal) {
		if (serverTurnToLocal.size === 0) return;
		for (const send of pendingSends.values()) if (send.origin.kind === "thread" && send.origin.threadId === id) expandSendKnownTurnIds(send, serverTurnToLocal);
	}
	function nextHydratedKnownEntry(existing, candidateLocalTurns, history, settledServerTurns, workflowId) {
		const resolvedWorkflow = workflowId ?? latestWorkflowIdOf(history);
		const nextLocal = pruneSettledLocalTurns(candidateLocalTurns, settledServerTurns);
		if (!existing) return {
			entry: {
				createdHere: false,
				fetchedFromServer: true,
				version: 1,
				baseHistory: history,
				latestWorkflowId: resolvedWorkflow,
				localTurns: nextLocal
			},
			dropped: []
		};
		return {
			entry: {
				createdHere: existing.createdHere,
				fetchedFromServer: true,
				version: existing.version + 1,
				baseHistory: history,
				latestWorkflowId: resolvedWorkflow ?? existing.latestWorkflowId,
				localTurns: nextLocal
			},
			dropped: existing.localTurns.filter((turn) => !nextLocal.includes(turn))
		};
	}
	function recordHydratedChat(id, history, workflowId) {
		const existing = knownChats.get(id);
		const candidateLocalTurns = existing ? existing.localTurns : liveTurnsAsLocalSnapshots(id);
		const alignment = alignKnownChatHistory(history, existing ? existing.baseHistory : [], candidateLocalTurns);
		if (alignment.status !== "aligned") {
			invalidateKnownChat(id);
			return;
		}
		aliasKnownPendingSendTurns(id, alignment.serverTurnToLocal);
		const { entry, dropped } = nextHydratedKnownEntry(existing, candidateLocalTurns, history, alignment.settledServerTurns, workflowId);
		touchKnownChatEntry(id, entry);
		if (dropped.length > 0) revokeDetachedPreviews(dropped);
	}
	function recallKnownChat(id) {
		const known = knownChats.get(id);
		if (!known) return void 0;
		touchKnownChatEntry(id, known);
		return {
			version: known.version,
			createdHere: known.createdHere,
			hasLocalTurns: known.localTurns.length > 0,
			hasBaseHistory: known.fetchedFromServer,
			latestWorkflowId: known.latestWorkflowId
		};
	}
	function invalidateKnownChat(id) {
		const removed = knownChats.get(id);
		if (!removed) return;
		knownChats.delete(id);
		if (removed.localTurns.length > 0) revokeDetachedPreviews(removed.localTurns);
	}
	function invalidateAllKnownChats() {
		const dropped = [...knownChats.values()].flatMap((known) => known.localTurns);
		knownChats.clear();
		if (dropped.length > 0) revokeDetachedPreviews(dropped);
	}
	function setIfMissing(map, key, value) {
		if (value !== void 0 && !map.has(key)) map.set(key, value);
	}
	function retireSettledBackgroundTurn(id, turnId) {
		const bg = backgroundTurns.get(turnId);
		if (!bg || bg.threadId !== id) return;
		backgroundTurns.delete(bg.messageId);
		bg.transport.settle();
		retireBackgroundTurn(bg);
		if (!threadHasLiveTurn(id)) clearSettledAskState(id);
	}
	function serverEndingOf(aligned, turnId) {
		return aligned.filter((row) => row.role === "assistant" && row.turn_id === turnId).sort((a, b) => a.seq - b.seq).at(-1)?.status === "complete" ? "completed" : "failed";
	}
	function setListIfMissing(map, key, items) {
		if (items && items.length > 0 && !map.has(key)) map.set(key, items);
	}
	function restoreLocalTurnSkill(localTurn) {
		const skill = localTurn.skillReference;
		if (!skill || userSkillReferences.value.has(localTurn.turnId)) return;
		userSkillReferences.value.set(localTurn.turnId, skill);
		if (!historySkillNames.value.includes(skill.name)) historySkillNames.value = [...historySkillNames.value, skill.name];
	}
	function restoreLocalTurnUserMetadata(localTurn) {
		setIfMissing(userTexts.value, localTurn.turnId, localTurn.userText);
		setListIfMissing(userAttachments.value, localTurn.turnId, localTurn.attachments);
		if (localTurn.tags && localTurn.tags.length > 0) userTags.value.set(localTurn.turnId, localTurn.tags);
		setListIfMissing(userWorkflowReferences.value, localTurn.turnId, localTurn.workflowReferences);
		restoreLocalTurnSkill(localTurn);
	}
	function collectSettledOverlayTurn(id, localTurn, bg, srvIdx, updatedMessages, aligned, settledLiveTurns) {
		if (bg && !bg.settled) settledLiveTurns.push({
			turn: {
				threadId: id,
				messageId: localTurn.turnId
			},
			persistedParts: srvIdx !== -1 ? updatedMessages[srvIdx].parts : void 0,
			ending: serverEndingOf(aligned, localTurn.turnId)
		});
		else if (bg) retireSettledBackgroundTurn(id, bg.messageId);
	}
	function takeOverlayMessage(localTurn, bg) {
		if (bg && !bg.settled) {
			bg.message.id = localTurn.turnId;
			return {
				message: bg.message,
				resume: bg
			};
		}
		if (bg?.settled) {
			backgroundTurns.delete(bg.messageId);
			retireBackgroundTurn(bg);
			return { message: normalizedMessageCopy(bg.message, localTurn.turnId, true) };
		}
		return { message: normalizedMessageCopy(localTurn.message, localTurn.turnId, true) };
	}
	function applyOverlayTurn(id, localTurn, updatedMessages, aligned, settledServerTurns, settledLiveTurns, nextLocal) {
		const srvIdx = updatedMessages.findIndex((msg) => msg.id === localTurn.turnId);
		const bgRaw = backgroundTurns.get(localTurn.turnId);
		const bg = bgRaw?.threadId === id ? bgRaw : void 0;
		if (settledServerTurns.has(localTurn.turnId)) {
			collectSettledOverlayTurn(id, localTurn, bg, srvIdx, updatedMessages, aligned, settledLiveTurns);
			return;
		}
		const display = takeOverlayMessage(localTurn, bg);
		const screenMessage = display.resume ? snapshotMessage(display.message) : display.message;
		const idx = srvIdx !== -1 ? (updatedMessages[srvIdx] = screenMessage, srvIdx) : updatedMessages.push(screenMessage) - 1;
		restoreLocalTurnUserMetadata(localTurn);
		nextLocal.push({
			...localTurn,
			message: snapshotMessage(display.message)
		});
		return display.resume ? {
			entry: display.resume,
			index: idx
		} : void 0;
	}
	function overlayLocalTurnsOnScreen(id, known, aligned, settledServerTurns) {
		const nextLocal = [];
		const settledLiveTurns = [];
		let resumed;
		const updatedMessages = [...messages.value];
		for (const localTurn of known.localTurns) {
			const candidate = applyOverlayTurn(id, localTurn, updatedMessages, aligned, settledServerTurns, settledLiveTurns, nextLocal);
			if (candidate) resumed = candidate;
		}
		messages.value = updatedMessages;
		if (resumed) {
			backgroundTurns.delete(resumed.entry.messageId);
			claimSlotForBackgroundTurn(resumed.entry, resumed.index, id);
		} else if (activeSlot.value === null && threadHasLiveTurn(id)) resumeBackgroundTurn();
		return {
			nextLocal,
			settledLiveTurns
		};
	}
	function collectOffScreenSettledTurns(id, aligned, settledServerTurns) {
		const settledLiveTurns = [];
		for (const bg of backgroundTurns.values()) {
			if (bg.threadId !== id || !settledServerTurns.has(bg.messageId)) continue;
			if (!bg.settled) {
				const parsed = normalizeAgentTranscript(aligned.filter((row) => row.turn_id === bg.messageId));
				settledLiveTurns.push({
					turn: {
						threadId: id,
						messageId: bg.messageId
					},
					persistedParts: parsed.messages[0]?.parts,
					ending: serverEndingOf(aligned, bg.messageId)
				});
			} else retireSettledBackgroundTurn(id, bg.messageId);
		}
		return settledLiveTurns;
	}
	function skipSnapshotTurnsOf(id, localTurns) {
		const skip = /* @__PURE__ */ new Set();
		for (const turn of localTurns) {
			const bg = backgroundTurns.get(turn.turnId);
			if (!(bg?.threadId === id && !bg.settled)) skip.add(turn.turnId);
		}
		return skip;
	}
	function applyKnownChatOnScreen(id, known, aligned, serverHistory, settledServerTurns, serverTurnToLocal, skipIfUnchanged) {
		if (skipIfUnchanged && known.localTurns.length === 0 && isEqual(known.baseHistory, serverHistory)) {
			latestWorkflowId.value ??= known.latestWorkflowId;
			return {
				nextLocal: known.localTurns,
				settledLiveTurns: [],
				unchanged: true
			};
		}
		if (activeSlot.value?.threadId === id) stashActiveTurn();
		hydrate(aligned, { skipSnapshotTurns: skipSnapshotTurnsOf(id, known.localTurns) });
		recordDisplayedTurnAliases(serverTurnToLocal);
		latestWorkflowId.value ??= known.latestWorkflowId;
		known.latestWorkflowId = latestWorkflowId.value ?? known.latestWorkflowId;
		return overlayLocalTurnsOnScreen(id, known, aligned, settledServerTurns);
	}
	function applyKnownChatState(id, serverHistory, onScreen, skipIfUnchanged = false) {
		const known = knownChats.get(id);
		if (!known) return { status: "missing" };
		const alignment = alignKnownChatHistory(serverHistory, known.baseHistory, known.localTurns);
		if (alignment.status !== "aligned") {
			invalidateKnownChat(id);
			return { status: alignment.status };
		}
		const { history: aligned, settledServerTurns, serverTurnToLocal } = alignment;
		aliasKnownPendingSendTurns(id, serverTurnToLocal);
		const dropped = known.localTurns.filter((turn) => settledServerTurns.has(turn.turnId));
		let nextLocal;
		let settledLiveTurns;
		if (!onScreen || threadId.value !== id) {
			settledLiveTurns = collectOffScreenSettledTurns(id, aligned, settledServerTurns);
			nextLocal = pruneSettledLocalTurns(known.localTurns, settledServerTurns);
			known.latestWorkflowId = latestWorkflowIdOf(serverHistory) ?? known.latestWorkflowId;
		} else {
			const applied = applyKnownChatOnScreen(id, known, aligned, serverHistory, settledServerTurns, serverTurnToLocal, skipIfUnchanged);
			if (applied.unchanged) return {
				status: "applied",
				settledLiveTurns: []
			};
			nextLocal = applied.nextLocal;
			settledLiveTurns = applied.settledLiveTurns;
		}
		known.baseHistory = serverHistory;
		known.fetchedFromServer ||= skipIfUnchanged;
		known.localTurns = nextLocal;
		if (dropped.length > 0) revokeDetachedPreviews(dropped);
		return {
			status: "applied",
			settledLiveTurns
		};
	}
	function hydrateKnownChat(id) {
		const known = knownChats.get(id);
		if (!known) return false;
		return applyKnownChatState(id, known.baseHistory, true, false).status === "applied";
	}
	function reconcileKnownChat(id, fresh, onScreen) {
		return applyKnownChatState(id, fresh, onScreen, true);
	}
	const status = computed(() => {
		const message = activeMessage.value;
		if (!message?.streaming) return "idle";
		return message.thinking ? "thinking" : "streaming";
	});
	return {
		messages,
		entries,
		activeTurnId,
		activeMessageId,
		activeTurnTabPath,
		turnTabs,
		awaitingApproval,
		pendingAskIds,
		askExpiresAtMs,
		onTurnCompleted: turnCompleted.on,
		onSnapshotTurnSettled: snapshotTurnSettled.on,
		onPendingSendsReconciled: pendingSendsReconciled.on,
		onTranscriptHydrated: transcriptHydrated.on,
		onBlankChatFailuresBound: blankChatFailuresBound.on,
		knownUserTurnIds,
		setTurnTabResolver,
		moveTurnToTab,
		adoptThreadTab,
		threadId,
		activeBlankChatId: computed(() => activeBlankChatId.value),
		adoptInitialBlankTab,
		blankChatIdForTab,
		advanceBlankChatIdForTab,
		setBlankChatIdForTab,
		tabKeyForBlankChat,
		currentOrigin,
		isOriginOnScreen,
		hasSendingPendingSend,
		hasSendingForOrigin,
		isOriginBusy,
		hasPendingSendForOrigin,
		discardFailedPendingSends,
		startPendingSend,
		capturePendingSendCanvasBaseline,
		failPendingSend,
		retryPendingSend,
		markPendingSendStopped,
		takePendingSend,
		bindCertainBlankChatFailures,
		getPendingSend,
		hasPendingSendForBlankChat,
		discardPendingSendsOutsideWorkspace,
		updatePendingAttachmentPreview,
		startBackgroundTurn,
		isStreaming,
		status,
		latestWorkflowId,
		recordApprovalShown,
		approvalShownAt,
		approvalTurnId,
		forgetApprovalTiming,
		forgetApproval,
		recordUser,
		setThreadId,
		recordFailedSend,
		recordPaywall,
		resolvePaywalls,
		claimPaywallImpression,
		answeringAskIds,
		setAskAnswering,
		recordAskAnswer,
		submittedAskAnswer,
		submittedAskKind,
		submittedAskMessageId,
		submittedAskMinSelections,
		takeSubmittedAskAnswer,
		markAskAwaitingResolution,
		asksAwaitingResolution,
		clearAskAwaitingResolution,
		completeAskResolutionReport,
		deferSubmittedAskCleanup,
		discardAskState,
		askKind,
		commitAsk,
		hasPendingAskCommit,
		retireAsk,
		isAskRetired,
		isAskPermanentlyRetired,
		confirmAskPending,
		reconcileApprovalParts,
		startTurn,
		ingest,
		setCanvasSyncGate,
		notifyCanvasCaughtUp,
		abortActiveTurn,
		stashActiveTurn,
		resumeBackgroundTurn,
		settleBackgroundTurn,
		dropBackgroundTurns,
		dropTurnsForThread,
		liveTurns,
		liveTurnMessageId,
		turnUsesSkill,
		historySkillNames,
		settleTurn,
		reconcileSettledTurn,
		markActiveTurnMissedFrames,
		isApprovalShown,
		isAskShown,
		hasApprovalShown,
		reset,
		hydrate,
		recordAcceptedTurn,
		bumpKnownChatVersion,
		knownChatVersion,
		isKnownChat,
		hasKnownLocalTurn,
		isKnownChatSettledFromServer,
		recordHydratedChat,
		recallKnownChat,
		invalidateKnownChat,
		invalidateAllKnownChats,
		hydrateKnownChat,
		reconcileKnownChat,
		retireSettledBackgroundTurn
	};
});
export { MAX_DESCRIPTION_CODE_POINTS as C, packByteSize as D, codePointLength as E, utf8ByteLength as O, CONTROL_CHARACTERS as S, RESERVED_PACK_NAMES as T, SUBSCRIBE_CATCHUP_GRACE_MS as _, areAgentWorkflowIdsEquivalent as a, parseSkillReferenceText as b, NO_FUNDS_PAUSE_REASON as c, isCreditsStopPart as d, isOpenAskPart as f, SUBSCRIBE_ACK_TIMEOUT_MS as g, STALE_AFTER_MS as h, latestWorkflowIdOf as i, promptReferenceParts as k, askIdOf as l, toAskResolution as m, isAttachmentKind as n, toolCanClaimCanvasContent as o, isUnconfirmedCanvasWrite as p, normalizeAgentTranscript as r, toolCanMutateCanvas as s, useAgentConversationStore as t, choosableCount as u, matchesHydratedUserTurn as v, PACK_NAME_PATTERN as w, serializeSkillReference as x, serializeWorkflowReferences as y };
