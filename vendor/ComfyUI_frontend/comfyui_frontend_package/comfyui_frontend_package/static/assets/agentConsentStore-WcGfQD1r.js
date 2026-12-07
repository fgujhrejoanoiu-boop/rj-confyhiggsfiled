import "./rolldown-runtime-BRpiWFbD.js";
import { F as webSessionSend, N as webSessionRequests, v as retryingSend } from "./api-DTnuz4nY.js";
import { a as fetchWithUnifiedRemint, o as shouldRemintCloudRequest, p as sessionRevokedRefusal, t as useTeamWorkspaceStore } from "./teamWorkspaceStore-CSah9ulw.js";
import { Bt as shallowRef, Lt as ref, P as computed, Pt as onScopeDispose, Rt as shallowReactive, St as watch, Wt as toValue, d as defineStore, jt as getCurrentScope } from "./vendor-vue-core-xxWoVcO6.js";
import { Bn as StorageSerializers, Vr as createEventHook } from "./vendor-reka-ui-CdjMsLQH.js";
import { D as union, S as object, T as string, l as array, u as boolean, x as number } from "./vendor-zod-D92eNrQO.js";
import { Ft as zGlobalSetting, wt as zErrorResponse } from "./requestTimeout-GIQqyddr.js";
import { h as getMediaTypeFromFilename } from "./formatUtil-CVVfOH6u.js";
import { t as useSafeLocalStorage } from "./useSafeStorage-CuwDwrON.js";
import { Q as getWorkspaceId, Z as StorageKeys } from "./storageIO-BoX-YI3j.js";
import { s as getComfyApiBaseUrl } from "./useFeatureFlags-C-Rah0yy.js";
import { t as useCurrentUser } from "./useCurrentUser-DZl2tIO8.js";
import { t as v4 } from "./v4-CwhPP3vG.js";
import { k as promptReferenceParts, v as matchesHydratedUserTurn, x as serializeSkillReference } from "./agentConversationStore-CNp_0wU4.js";
import { a as agentSettingsAuthHeader, o as agentSettingsCredentialRail } from "./agentPanelStore-DCJBY1jI.js";
// src/workbench/extensions/agent/composables/agent/useCanvasSelection.ts
function selectedNodeKey(node) {
	return node.locatorId ?? node.id;
}
function signature(scope, nodes) {
	return JSON.stringify([scope, nodes.map(selectedNodeKey).sort()]);
}
function useCanvasSelection(options) {
	const staged = options.staged ?? ref([]);
	const consumedSig = ref(null);
	const stagedSig = ref(null);
	const dismissedSig = options.dismissedSignature ?? ref(null);
	let lastLiveSig = null;
	let stopSelectionWatch;
	function retainOffSelectionNodes(nodes) {
		if (!options.retainStagedNode) return nodes;
		const selectedKeys = new Set(nodes.map(selectedNodeKey));
		return [...staged.value.filter((node) => options.retainStagedNode?.(node) && !selectedKeys.has(selectedNodeKey(node))), ...nodes];
	}
	function stageUserSelection(nodes) {
		const previousKeys = new Set(staged.value.map(selectedNodeKey));
		if (nodes.some((node) => !previousKeys.has(selectedNodeKey(node)))) options.onNodesAdded?.();
		staged.value = nodes;
	}
	watch(() => toValue(options.enabled ?? true), (enabled) => {
		stopSelectionWatch?.();
		stopSelectionWatch = void 0;
		if (!enabled) {
			staged.value = [];
			consumedSig.value = null;
			stagedSig.value = null;
			dismissedSig.value = null;
			lastLiveSig = null;
			return;
		}
		stopSelectionWatch = watch(() => [
			toValue(options.isLive),
			toValue(options.isTracking ?? true),
			toValue(options.scope ?? null),
			toValue(options.selection)
		], ([isLive, isTracking, scope, nodes]) => {
			if (!isLive) {
				if (options.retainWhenNotLive) return;
				staged.value = [];
				consumedSig.value = null;
				stagedSig.value = null;
				lastLiveSig = null;
				return;
			}
			if (!isTracking) return;
			const projectedNodes = retainOffSelectionNodes(nodes);
			if (projectedNodes.length === 0) {
				staged.value = [];
				consumedSig.value = null;
				stagedSig.value = null;
				if (lastLiveSig !== null) dismissedSig.value = null;
				lastLiveSig = null;
				return;
			}
			const sig = signature(scope, projectedNodes);
			lastLiveSig = sig;
			if (sig !== dismissedSig.value) dismissedSig.value = null;
			if (sig === dismissedSig.value) return;
			if (sig === consumedSig.value || sig === stagedSig.value) return;
			consumedSig.value = null;
			stagedSig.value = sig;
			stageUserSelection(projectedNodes);
		}, {
			immediate: true,
			deep: true,
			flush: "sync"
		});
	}, {
		immediate: true,
		flush: "sync"
	});
	if (getCurrentScope()) onScopeDispose(() => stopSelectionWatch?.());
	function currentSignature() {
		return signature(toValue(options.scope ?? null), toValue(options.selection));
	}
	function consume() {
		const tags = staged.value;
		consumedSig.value = currentSignature();
		staged.value = [];
		return tags;
	}
	function dismissed() {
		return dismissedSig.value !== null && dismissedSig.value === currentSignature();
	}
	function remove(id) {
		staged.value = staged.value.filter((node) => selectedNodeKey(node) !== id);
		if (staged.value.length === 0) dismissedSig.value = currentSignature();
	}
	function add(node) {
		if (staged.value.some((tag) => selectedNodeKey(tag) === selectedNodeKey(node))) return;
		stageUserSelection([...staged.value, node]);
	}
	function replace(nodes) {
		staged.value = [...nodes];
		consumedSig.value = null;
		stagedSig.value = nodes.length ? signature(toValue(options.scope ?? null), nodes) : null;
		if (nodes.length) dismissedSig.value = null;
	}
	return {
		staged,
		consume,
		dismissed,
		remove,
		add,
		replace
	};
}
// src/workbench/extensions/agent/types/composerPrompt.ts
function composerReferenceKey(reference) {
	switch (reference.kind) {
		case "workflow": return `workflow:${reference.id}`;
		case "skill": return `skill:${reference.name}`;
		case "node": return `node:${JSON.stringify([reference.scope, selectedNodeKey(reference.node)])}`;
		case "asset": return `asset:${reference.attachment.id}`;
		case "error": return `error:${reference.id}`;
	}
}
function composerReferenceName(reference) {
	switch (reference.kind) {
		case "workflow": return reference.name;
		case "skill": return reference.name;
		case "node": return `${reference.node.title} #${reference.node.id}`;
		case "asset": return reference.attachment.name;
		case "error": return reference.context.label;
	}
}
// src/workbench/extensions/agent/utils/agentMessageText.ts
function nodeReferenceText(name) {
	return `@[Node: ${name}]`;
}
function assetReferenceText(name, resolvedKind) {
	return `@[${{
		image: "Image",
		video: "Video",
		audio: "Audio",
		"3D": "3D",
		text: "File",
		other: "File"
	}[resolvedKind ?? getMediaTypeFromFilename(name)]}: ${name}]`;
}
function agentMessageText(message) {
	const text = promptReferenceParts(message.text, message.workflowReferences ?? [], message.skillReference).map((part) => part.type === "text" ? part.text : part.type === "skill" ? `/${part.reference.name}` : `@[Workflow: ${part.reference.name}]`).join("");
	const context = [...(message.tags ?? []).map(nodeReferenceText), ...(message.attachments ?? []).map(({ name, kind }) => assetReferenceText(name, kind))].filter((label) => !text.includes(label));
	return [text, ...new Set(context)].filter(Boolean).join("\n");
}
// src/workbench/extensions/agent/utils/composerPrompt.ts
function insertComposerReference(prompt, reference, insertion) {
	const textOffset = Math.min(prompt.text.length, Math.max(0, insertion.textOffset));
	const referenceIndex = Math.min(prompt.references.length, Math.max(0, insertion.referenceIndex));
	const needsSpace = prompt.text[textOffset] !== " ";
	const references = prompt.references.map((item, index) => ({
		...item,
		textOffset: needsSpace && (item.textOffset > textOffset || item.textOffset === textOffset && index >= referenceIndex) ? item.textOffset + 1 : item.textOffset
	}));
	references.splice(referenceIndex, 0, {
		...reference,
		textOffset
	});
	let caretReferenceIndex = referenceIndex + 1;
	while (references[caretReferenceIndex]?.textOffset === textOffset) caretReferenceIndex++;
	return {
		prompt: {
			text: needsSpace ? `${prompt.text.slice(0, textOffset)} ${prompt.text.slice(textOffset)}` : prompt.text,
			references
		},
		insertion: {
			textOffset: textOffset + 1,
			referenceIndex: caretReferenceIndex
		}
	};
}
function composerPromptForSend(prompt) {
	let text = "";
	let offset = 0;
	const workflowReferences = [];
	let skillReference;
	for (const reference of prompt.references) {
		text += prompt.text.slice(offset, reference.textOffset);
		offset = reference.textOffset;
		if (reference.kind === "workflow") {
			const { kind: _kind, ...workflow } = reference;
			workflowReferences.push({
				...workflow,
				textOffset: text.length
			});
		} else if (reference.kind === "skill") {
			const { kind: _kind, scope: _scope, resolvePastedName: _resolvePastedName, ...skill } = reference;
			skillReference = {
				...skill,
				textOffset: text.length,
				workflowIndex: workflowReferences.length
			};
		} else if (reference.kind !== "error") {
			const name = composerReferenceName(reference);
			text += reference.kind === "node" ? nodeReferenceText(name) : assetReferenceText(name);
		}
	}
	return {
		text: text + prompt.text.slice(offset),
		workflowReferences,
		...skillReference ? { skillReference } : {}
	};
}
function sameComposerReferenceOrder(a, b) {
	return a.references.length === b.references.length && a.references.every((reference, index) => composerReferenceKey(reference) === composerReferenceKey(b.references[index]));
}
function promptSkillCount(prompt) {
	return prompt.references.some((reference) => reference.kind === "skill") ? 1 : 0;
}
function composerPromptForSubmission(prompt) {
	const snapshot = composerPromptForSend(prompt);
	let text = "";
	const workflowReferences = [];
	for (const part of promptReferenceParts(snapshot.text, snapshot.workflowReferences, snapshot.skillReference)) if (part.type === "text") text += part.text;
	else if (part.type === "skill") text += serializeSkillReference(part.reference);
	else workflowReferences.push({
		...part.reference,
		textOffset: text.length
	});
	return {
		text,
		workflowReferences
	};
}
// src/workbench/extensions/agent/utils/videoThumbnail.ts
function createVideoThumbnail(source, signal) {
	if (signal.aborted) return Promise.resolve(void 0);
	const video = document.createElement("video");
	video.crossOrigin = "anonymous";
	video.preload = "auto";
	video.muted = true;
	video.playsInline = true;
	return new Promise((resolve) => {
		let settled = false;
		const finish = (url) => {
			if (settled) return;
			settled = true;
			clearTimeout(timer);
			signal.removeEventListener("abort", cancel);
			video.removeEventListener("error", cancel);
			video.removeEventListener("loadeddata", capture);
			video.pause();
			video.removeAttribute("src");
			video.load();
			resolve(url);
		};
		const cancel = () => finish();
		const capture = () => {
			if (!video.videoWidth || !video.videoHeight) return finish();
			try {
				const canvas = document.createElement("canvas");
				const scale = Math.min(320 / video.videoWidth, 320 / video.videoHeight, 1);
				canvas.width = Math.max(1, Math.round(video.videoWidth * scale));
				canvas.height = Math.max(1, Math.round(video.videoHeight * scale));
				const context = canvas.getContext("2d");
				if (!context) return finish();
				context.drawImage(video, 0, 0, canvas.width, canvas.height);
				canvas.toBlob((blob) => {
					if (!settled) finish(blob ? URL.createObjectURL(blob) : void 0);
				}, "image/jpeg", .8);
			} catch {
				finish();
			}
		};
		const timer = setTimeout(cancel, 15e3);
		signal.addEventListener("abort", cancel, { once: true });
		video.addEventListener("error", cancel, { once: true });
		video.addEventListener("loadeddata", capture, { once: true });
		video.src = source;
		video.load();
	});
}
// src/workbench/extensions/agent/stores/agent/agentComposerStore.ts
/**
* `insertComposerReference` (composerPrompt.ts) pads an empty `text` with a
* literal space on first insert. Once the last reference is removed, that
* padding is meaningless whitespace rather than real content, so it is
* cleared along with the reference that caused it.
*/
function resetTextWhenReferencesCleared(text, references) {
	return references.length === 0 && text.trim() === "" ? "" : text;
}
function composerReferencePosition(reference) {
	return `${composerReferenceKey(reference)}@${reference.textOffset}`;
}
var zSavedWorkflowReference = object({
	id: string(),
	name: string(),
	unavailable: boolean().optional(),
	textOffset: number()
});
var zSavedDraft = object({
	threadId: string().nullable(),
	tabPath: string().optional(),
	text: string(),
	workflowReferences: array(zSavedWorkflowReference)
});
var zSavedDrafts = union([array(zSavedDraft), zSavedDraft.transform((draft) => [draft])]);
var zPendingSendBackup = object({
	clientMessageId: string(),
	threadId: string().nullable(),
	tabPath: string().optional(),
	text: string(),
	workflowReferences: array(zSavedWorkflowReference),
	expectedText: string(),
	expectedSkillName: string().optional(),
	knownTurnIds: array(string())
});
var zPendingSendBackups = array(zPendingSendBackup);
function applyWorkflowReferenceToPrompt(current, reference, captured) {
	if (captured.from !== void 0 && captured.to !== void 0) {
		const start = Math.min(current.text.length, Math.max(0, captured.from));
		const end = Math.min(current.text.length, Math.max(start, captured.to));
		if (captured.expectedTrigger === void 0 || current.text.slice(start, end) === captured.expectedTrigger) {
			const removed = end - start;
			const text = current.text.slice(0, start) + current.text.slice(end);
			const references = current.references.map((item) => ({
				...item,
				textOffset: item.textOffset >= end ? item.textOffset - removed : item.textOffset > start ? start : item.textOffset
			}));
			const referenceIndex = references.filter((item) => item.textOffset <= start).length;
			return insertComposerReference({
				text,
				references
			}, {
				kind: "workflow",
				...reference,
				textOffset: start
			}, {
				textOffset: start,
				referenceIndex
			}).prompt;
		}
	}
	return insertComposerReference(current, {
		kind: "workflow",
		...reference,
		textOffset: captured.insertionPoint.textOffset
	}, captured.insertionPoint).prompt;
}
var MAX_KEPT_DRAFTS = 20;
var MAX_ACTIVE_CAPTURES = 32;
var NO_DRAFT_KEY = "";
function emptyKeptDraft() {
	return {
		prompt: {
			text: "",
			references: []
		},
		attachmentIds: [],
		origin: "typed",
		starterPrompt: null,
		prefill: NO_PREFILL
	};
}
var NO_PREFILL = { status: "none" };
function isUntouchedPrefill(state, current) {
	return state.status === "prefilled" && current.text === state.text && current.references.some((item) => item.kind === "error" && item.id === state.chipId);
}
function withoutPrefilledAsk(state, current) {
	const text = current.text.slice(0, current.text.length - state.askSuffix.length);
	return {
		text,
		references: current.references.map((item) => ({
			...item,
			textOffset: Math.min(item.textOffset, text.length)
		}))
	};
}
function isBlankDraft(current) {
	return current.text.trim() === "" && current.references.every((item) => item.kind === "error");
}
function placeErrorChip(current, chip) {
	const index = current.references.findIndex((item) => item.kind === "error");
	if (index === -1) return insertComposerReference(current, chip, {
		textOffset: 0,
		referenceIndex: 0
	}).prompt;
	return {
		text: current.text,
		references: current.references.flatMap((item, itemIndex) => {
			if (itemIndex === index) return [{
				...chip,
				textOffset: item.textOffset
			}];
			return item.kind === "error" ? [] : [item];
		})
	};
}
function withAsk(prompt, ask) {
	const separator = prompt.text.endsWith(" ") ? "" : " ";
	return {
		...prompt,
		text: `${prompt.text}${separator}${ask}`
	};
}
var useAgentComposerStore = defineStore("agentComposer", () => {
	const keptDrafts = /* @__PURE__ */ new Map();
	const activeCaptures = /* @__PURE__ */ new Set();
	let activeDraftKey = null;
	function currentDraftKey() {
		return activeDraftKey ?? NO_DRAFT_KEY;
	}
	let draftActivationCount = 0;
	const draftState = shallowRef({
		text: "",
		references: []
	});
	const prompt = computed(() => draftState.value);
	const draft = computed(() => prompt.value.text);
	const attachmentIds = ref([]);
	const assetsById = shallowReactive(/* @__PURE__ */ new Map());
	const attachments = computed(() => attachmentIds.value.flatMap((id) => {
		const attachment = assetsById.get(id);
		return attachment ? [attachment] : [];
	}));
	const workflowReferences = computed(() => prompt.value.references.flatMap((item) => {
		if (item.kind !== "workflow") return [];
		const { kind: _kind, ...reference } = item;
		return [reference];
	}));
	const nodes = computed(() => prompt.value.references.flatMap((item) => item.kind === "node" ? [item.node] : []));
	const selectionModeNodeKeys = ref(/* @__PURE__ */ new Set());
	const hasDraft = computed(() => draft.value.trim() !== "" || attachments.value.length > 0 || prompt.value.references.length > 0);
	const nodeScope = ref(null);
	let skillScope = null;
	const promptEpoch = ref(0);
	const errorContext = computed(() => {
		const reference = prompt.value.references.find((item) => item.kind === "error");
		return reference?.kind === "error" ? reference.context : null;
	});
	const promptOrigin = ref("typed");
	const starterPrompt = ref(null);
	const insertionPoint = shallowRef({
		textOffset: 0,
		referenceIndex: 0
	});
	const pendingCaret = shallowRef(null);
	const prefill = shallowRef(NO_PREFILL);
	const retiredAssets = /* @__PURE__ */ new Set();
	const thumbnailJobs = /* @__PURE__ */ new Map();
	onScopeDispose(() => {
		for (const job of thumbnailJobs.values()) job.controller.abort();
		thumbnailJobs.clear();
		for (const attachment of assetsById.values()) revokePreview(attachment);
	});
	function cancelThumbnail(id) {
		thumbnailJobs.get(id)?.controller.abort();
		thumbnailJobs.delete(id);
	}
	function ensureThumbnail(attachment) {
		const { id, mediaUrl, previewUrl } = attachment;
		if ((attachment.mediaKind ?? getMediaTypeFromFilename(attachment.name)) !== "video" || !mediaUrl || previewUrl) {
			cancelThumbnail(id);
			return;
		}
		if (thumbnailJobs.get(id)?.source === mediaUrl) return;
		cancelThumbnail(id);
		const job = {
			source: mediaUrl,
			controller: new AbortController()
		};
		thumbnailJobs.set(id, job);
		createVideoThumbnail(mediaUrl, job.controller.signal).then((url) => {
			if (!url) return;
			const current = assetsById.get(id);
			if (thumbnailJobs.get(id) !== job || !current || current.previewUrl || current.mediaUrl !== mediaUrl) {
				URL.revokeObjectURL(url);
				return;
			}
			updateAttachment(id, { previewUrl: url });
		});
	}
	const gateHold = shallowRef(null);
	const retainedByOwner = /* @__PURE__ */ new Map();
	const assetPreviewUpdated = createEventHook();
	const rejectedDraft = shallowRef(null);
	const rejectedDraftUnchanged = computed(() => {
		const rejected = rejectedDraft.value;
		if (!rejected) return false;
		const ids = attachmentIds.value;
		if (rejected.attachmentIds.length !== ids.length) return false;
		if (!rejected.attachmentIds.every((id, index) => id === ids[index])) return false;
		const current = draftState.value;
		return rejected.prompt.text === current.text && rejected.prompt.references.length === current.references.length && rejected.prompt.references.every((reference, index) => composerReferencePosition(reference) === composerReferencePosition(current.references[index]));
	});
	const revision = ref(0);
	let nextGateHoldId = 0;
	function updateDraft(next) {
		++revision.value;
		draftState.value = next;
	}
	function prefillGreeting(text) {
		if (draft.value !== "" || hasDraft.value || gateHold.value) return;
		setText(text);
		markSuggestedPrompt();
		const ownedRevision = revision.value;
		return () => {
			if (revision.value !== ownedRevision) return;
			setText("");
			promptOrigin.value = "typed";
			starterPrompt.value = null;
			resetPromptHistory();
		};
	}
	function setInsertionPoint(point) {
		insertionPoint.value = point;
	}
	function resetPromptHistory() {
		++promptEpoch.value;
	}
	function setText(text) {
		if (text === draft.value) return;
		updateDraft({
			text,
			references: prompt.value.references.map((item) => ({
				...item,
				textOffset: Math.min(text.length, item.textOffset)
			}))
		});
		insertionPoint.value = {
			textOffset: text.length,
			referenceIndex: prompt.value.references.length
		};
	}
	function resolveEditorReference(item) {
		if (item.kind === "node" && item.scope !== nodeScope.value) return [];
		if (item.kind !== "asset") return [item];
		if (!attachmentIds.value.includes(item.attachment.id)) return [];
		const attachment = assetsById.get(item.attachment.id);
		if (!attachment) return [];
		return [{
			...item,
			attachment
		}];
	}
	function applyEditorPrompt(next, metadataOnly = false) {
		const seen = /* @__PURE__ */ new Set();
		let hasSkill = false;
		const references = next.references.flatMap((item) => {
			if (item.kind === "skill") {
				if (item.scope !== skillScope || hasSkill) return [];
				hasSkill = true;
			}
			const key = composerReferenceKey(item);
			if (item.kind !== "asset" && seen.has(key)) return [];
			seen.add(key);
			return resolveEditorReference(item);
		});
		if (!next.text.trim() && references.length === 0 && (promptOrigin.value === "suggestion" || promptOrigin.value === "selection_toolbox" || promptOrigin.value === "selection_toolbox_suggestion")) {
			promptOrigin.value = "typed";
			starterPrompt.value = null;
		}
		if (promptOrigin.value === "error_context" && !references.some((item) => item.kind === "error")) promptOrigin.value = "typed";
		if (metadataOnly) draftState.value = {
			text: next.text,
			references
		};
		else updateDraft({
			text: next.text,
			references
		});
	}
	function resolveSkillMetadata(next) {
		if (next.text !== prompt.value.text) return;
		const previous = prompt.value.references.find((item) => item.kind === "skill");
		const resolved = next.references.find((item) => item.kind === "skill");
		if (!previous?.resolvePastedName || !resolved || resolved.resolvePastedName || previous.name !== resolved.name || previous.scope !== resolved.scope) return;
		applyEditorPrompt(next, true);
	}
	function markSuggestedPrompt(source) {
		promptOrigin.value = "suggestion";
		starterPrompt.value = source ?? null;
	}
	function setErrorContext(context, ask) {
		const owned = prefill.value;
		const current = owned.status === "prefilled" && isUntouchedPrefill(owned, prompt.value) ? withoutPrefilledAsk(owned, prompt.value) : isBlankDraft(prompt.value) ? {
			text: "",
			references: []
		} : prompt.value;
		const chip = {
			kind: "error",
			id: v4(),
			context,
			textOffset: 0
		};
		const placed = placeErrorChip(current, chip);
		const prefills = ask !== void 0 && current.text.trim() === "";
		const next = prefills ? withAsk(placed, ask) : placed;
		prefill.value = prefills ? {
			status: "prefilled",
			text: next.text,
			chipId: chip.id,
			askSuffix: next.text.slice(placed.text.length)
		} : NO_PREFILL;
		const end = {
			textOffset: next.text.length,
			referenceIndex: next.references.length
		};
		insertionPoint.value = end;
		promptOrigin.value = "error_context";
		starterPrompt.value = null;
		resetPromptHistory();
		pendingCaret.value = end;
		updateDraft(next);
	}
	function clearPendingCaret() {
		pendingCaret.value = null;
	}
	function focusAtEnd() {
		pendingCaret.value = "end";
	}
	function clearErrorContext() {
		const references = prompt.value.references.filter((item) => item.kind !== "error");
		if (references.length === prompt.value.references.length) return;
		prefill.value = NO_PREFILL;
		if (promptOrigin.value === "error_context") promptOrigin.value = "typed";
		resetPromptHistory();
		updateDraft({
			text: resetTextWhenReferencesCleared(draft.value, references),
			references
		});
	}
	function snapshotReferences(next) {
		return promptReferenceParts(next.text, next.workflowReferences, next.skillReference).flatMap((part) => {
			if (part.type === "text") return [];
			if (part.type === "workflow") return [{
				...part.reference,
				kind: "workflow"
			}];
			return [{
				...part.reference,
				kind: "skill",
				scope: skillScope ?? ""
			}];
		});
	}
	function replacePrompt(next) {
		promptOrigin.value = "edited";
		starterPrompt.value = null;
		resetPromptHistory();
		updateDraft({
			text: next.text,
			references: [...snapshotReferences(next), ...prompt.value.references.filter((item) => item.kind !== "workflow" && item.kind !== "skill").map((item) => ({
				...item,
				textOffset: Math.min(item.textOffset, next.text.length)
			}))].sort((a, b) => a.textOffset - b.textOffset)
		});
	}
	function restorePrompt(next, included = attachments.value) {
		for (const attachment of included) {
			const current = assetsById.get(attachment.id);
			const restored = {
				...attachment,
				...current?.mediaUrl === attachment.mediaUrl && current?.previewUrl && !attachment.previewUrl ? { previewUrl: current.previewUrl } : {}
			};
			if (current) revokePreview(current, restored);
			assetsById.set(attachment.id, restored);
			retiredAssets.delete(attachment.id);
			ensureThumbnail(restored);
		}
		attachmentIds.value = included.map(({ id }) => id);
		resetPromptHistory();
		applyEditorPrompt(next);
		releaseUnusedAssets();
	}
	function replaceDraft(next) {
		restorePrompt({
			text: next.text,
			references: snapshotReferences(next)
		}, next.attachments);
	}
	function setWorkflowReferences(references) {
		updateDraft({
			text: draft.value,
			references: [...references.map((item) => ({
				...item,
				kind: "workflow"
			})), ...prompt.value.references.filter((item) => item.kind !== "workflow")].sort((a, b) => a.textOffset - b.textOffset)
		});
	}
	function removeReference(key) {
		const references = prompt.value.references.filter((item) => composerReferenceKey(item) !== key);
		if (references.length !== prompt.value.references.length) updateDraft({
			text: resetTextWhenReferencesCleared(draft.value, references),
			references
		});
	}
	function removeWorkflowReference(id) {
		removeReference(`workflow:${id}`);
	}
	function setNodeScope(scope) {
		if (scope === nodeScope.value) return;
		nodeScope.value = scope;
		selectionModeNodeKeys.value = /* @__PURE__ */ new Set();
		if (nodes.value.length === 0) return;
		resetPromptHistory();
		const references = prompt.value.references.filter((item) => item.kind !== "node");
		updateDraft({
			text: resetTextWhenReferencesCleared(draft.value, references),
			references
		});
	}
	function setNodes(next) {
		if (next.length === nodes.value.length && next.every((node, index) => {
			const previous = nodes.value[index];
			return node.id === previous.id && node.locatorId === previous.locatorId && node.title === previous.title;
		})) return;
		const byKey = new Map(next.map((node) => [selectedNodeKey(node), node]));
		let result = {
			text: draft.value,
			references: prompt.value.references.flatMap((item) => {
				if (item.kind !== "node") return [item];
				const node = byKey.get(selectedNodeKey(item.node));
				return node ? [{
					...item,
					node
				}] : [];
			})
		};
		if (nodeScope.value !== null) for (const node of next) {
			if (result.references.some((item) => item.kind === "node" && selectedNodeKey(item.node) === selectedNodeKey(node))) continue;
			const inserted = insertComposerReference(result, {
				kind: "node",
				node: { ...node },
				scope: nodeScope.value,
				textOffset: 0
			}, insertionPoint.value);
			result = inserted.prompt;
			insertionPoint.value = inserted.insertion;
		}
		updateDraft({
			...result,
			text: resetTextWhenReferencesCleared(result.text, result.references)
		});
	}
	function setSelectionModeNodeKeys(keys) {
		const stagedKeys = new Set(nodes.value.map(selectedNodeKey));
		selectionModeNodeKeys.value = new Set([...keys].filter((key) => stagedKeys.has(key)));
	}
	function setSkillScope(scope) {
		if (scope === skillScope) return;
		skillScope = scope;
		if (!prompt.value.references.some((item) => item.kind === "skill")) return;
		resetPromptHistory();
		const references = prompt.value.references.filter((item) => item.kind !== "skill");
		updateDraft({
			text: resetTextWhenReferencesCleared(draft.value, references),
			references
		});
	}
	function addAttachment(attachment) {
		if (assetsById.has(attachment.id) || retiredAssets.has(attachment.id)) return false;
		if (attachment.sourceKey && attachments.value.some((item) => item.sourceKey === attachment.sourceKey)) return false;
		assetsById.set(attachment.id, { ...attachment });
		attachmentIds.value = [...attachmentIds.value, attachment.id];
		++revision.value;
		ensureThumbnail(attachment);
		return true;
	}
	function attachmentsOwning(sourceId) {
		if (attachmentIds.value.includes(sourceId)) return attachments.value;
		for (const kept of keptDrafts.values()) if (kept.attachmentIds.includes(sourceId)) return kept.attachmentIds.flatMap((id) => assetsById.get(id) ?? []);
	}
	function addAttachmentForSource(sourceId, attachment) {
		if (attachmentIds.value.includes(sourceId)) return addAttachment(attachment);
		if (assetsById.has(attachment.id) || retiredAssets.has(attachment.id)) return false;
		for (const [key, kept] of keptDrafts) {
			if (!kept.attachmentIds.includes(sourceId)) continue;
			const existing = kept.attachmentIds.flatMap((id) => assetsById.get(id) ?? []);
			if (attachment.sourceKey && existing.some((item) => item.sourceKey === attachment.sourceKey)) return false;
			assetsById.set(attachment.id, { ...attachment });
			keptDrafts.set(key, {
				...kept,
				attachmentIds: [...kept.attachmentIds, attachment.id]
			});
			ensureThumbnail(attachment);
			return true;
		}
		return false;
	}
	function referenceAttachment(id) {
		const attachment = assetsById.get(id);
		if (!attachment || !attachmentIds.value.includes(id)) return false;
		const inserted = insertComposerReference(prompt.value, {
			kind: "asset",
			attachment: { ...attachment },
			textOffset: 0
		}, insertionPoint.value);
		insertionPoint.value = inserted.insertion;
		updateDraft(inserted.prompt);
		return true;
	}
	function revokePreview(attachment, retained) {
		const retainedUrls = /* @__PURE__ */ new Set([retained?.previewUrl, retained?.mediaUrl]);
		for (const url of /* @__PURE__ */ new Set([attachment.previewUrl, attachment.mediaUrl])) if (url?.startsWith("blob:") && !retainedUrls.has(url)) URL.revokeObjectURL(url);
	}
	function updateAttachment(id, patch) {
		const previous = assetsById.get(id);
		if (!previous) {
			revokePreview(patch);
			return;
		}
		const attachment = {
			...previous,
			...patch,
			id
		};
		if (attachment.mediaUrl !== previous.mediaUrl) cancelThumbnail(id);
		revokePreview(previous, attachment);
		assetsById.set(id, attachment);
		if (patch.previewUrl) assetPreviewUpdated.trigger({
			id,
			previewUrl: patch.previewUrl
		});
		ensureThumbnail(attachment);
		if (prompt.value.references.some((item) => item.kind === "asset" && item.attachment.id === id)) updateDraft({
			text: draft.value,
			references: prompt.value.references.map((item) => item.kind === "asset" && item.attachment.id === id ? {
				...item,
				attachment
			} : item)
		});
	}
	function removeAttachment(id) {
		if (!isAssetRetained(id)) {
			cancelThumbnail(id);
			const attachment = assetsById.get(id);
			if (attachment) revokePreview(attachment);
			assetsById.delete(id);
			retiredAssets.add(id);
		}
		if (attachmentIds.value.includes(id)) {
			attachmentIds.value = attachmentIds.value.filter((item) => item !== id);
			++revision.value;
		}
		for (const [key, kept] of keptDrafts) {
			if (!kept.attachmentIds.includes(id)) continue;
			keptDrafts.set(key, {
				...kept,
				attachmentIds: kept.attachmentIds.filter((item) => item !== id)
			});
		}
		removeReference(`asset:${id}`);
	}
	function isAssetRetained(id) {
		for (const ownerIds of retainedByOwner.values()) if (ownerIds.has(id)) return true;
		return false;
	}
	function holdAssets(ids) {
		retainAssets("promptQueue", ids);
	}
	function retainAssets(ownerKey, ids) {
		if (ids.length === 0) retainedByOwner.delete(ownerKey);
		else retainedByOwner.set(ownerKey, new Set(ids));
	}
	function transferRetainedAssets(fromOwnerKey, toOwnerKey) {
		const ids = retainedByOwner.get(fromOwnerKey);
		retainedByOwner.delete(fromOwnerKey);
		if (ids && ids.size > 0) retainedByOwner.set(toOwnerKey, ids);
	}
	function releaseRetainedAssets(ownerKey) {
		if (!retainedByOwner.delete(ownerKey)) return;
		releaseUnusedAssets();
	}
	function releaseUnusedAssets(preserveAssetIds) {
		const retained = new Set(attachments.value.map(({ id }) => id));
		for (const id of preserveAssetIds ?? []) retained.add(id);
		for (const ownerIds of retainedByOwner.values()) for (const id of ownerIds) retained.add(id);
		for (const kept of keptDrafts.values()) for (const id of kept.attachmentIds) retained.add(id);
		for (const [id, attachment] of assetsById) if (!retained.has(id)) {
			cancelThumbnail(id);
			revokePreview(attachment);
			assetsById.delete(id);
			retiredAssets.add(id);
		}
	}
	function markNodeAskPrompt(origin) {
		promptOrigin.value = origin;
		starterPrompt.value = null;
	}
	function startExternalGateHold(clientMessageId, snapshot, backup = {}) {
		holdPendingSendDraft(clientMessageId, backup);
		const id = ++nextGateHoldId;
		gateHold.value = {
			id,
			clientMessageId,
			revision: revision.value,
			snapshot
		};
		return id;
	}
	function startGateHold(clientMessageId, snapshot = {
		prompt: prompt.value,
		attachments: [...attachments.value],
		nodes: [...nodes.value],
		targetInstanceId: null,
		promptOrigin: promptOrigin.value,
		starterPrompt: starterPrompt.value
	}, backup = {}) {
		holdPendingSendDraft(clientMessageId, backup);
		clearDraft();
		const id = ++nextGateHoldId;
		gateHold.value = {
			id,
			clientMessageId,
			revision: revision.value,
			snapshot
		};
		return id;
	}
	function releaseGateHold(id) {
		if (gateHold.value?.id !== id) return;
		gateHold.value = null;
		releaseUnusedAssets();
	}
	function cancelGateHold() {
		const held = gateHold.value;
		if (!held) return null;
		gateHold.value = null;
		return held;
	}
	function restoreSubmissionMeta(origin, chip) {
		promptOrigin.value = origin;
		starterPrompt.value = chip;
	}
	function markRejectedDraft() {
		if (!draftState.value.text && attachmentIds.value.length === 0) return;
		rejectedDraft.value = {
			prompt: {
				text: draftState.value.text,
				references: [...draftState.value.references]
			},
			attachmentIds: [...attachmentIds.value]
		};
	}
	function clearDraft() {
		resetPromptHistory();
		rejectedDraft.value = null;
		promptOrigin.value = "typed";
		starterPrompt.value = null;
		prefill.value = NO_PREFILL;
		attachmentIds.value = [];
		updateDraft({
			text: "",
			references: []
		});
		insertionPoint.value = {
			textOffset: 0,
			referenceIndex: 0
		};
		releaseUnusedAssets();
	}
	function toKeptPrompt(source) {
		const references = source.references.filter((item) => item.kind !== "node");
		return {
			text: resetTextWhenReferencesCleared(source.text, references),
			references
		};
	}
	function trimKeptDrafts(preserveAssetIds) {
		let evicted = false;
		for (const key of keptDrafts.keys()) {
			if (keptDrafts.size <= MAX_KEPT_DRAFTS) break;
			keptDrafts.delete(key);
			evicted = true;
		}
		if (evicted) releaseUnusedAssets(preserveAssetIds);
	}
	function keepActiveDraft(preserveAssetIds) {
		if (activeDraftKey === null) return;
		keptDrafts.delete(activeDraftKey);
		const keptPrompt = toKeptPrompt(prompt.value);
		const ids = attachments.value.map(({ id }) => id);
		if (keptPrompt.text.trim() === "" && keptPrompt.references.length === 0 && ids.length === 0) return;
		keptDrafts.set(activeDraftKey, {
			prompt: keptPrompt,
			attachmentIds: ids,
			origin: promptOrigin.value,
			starterPrompt: starterPrompt.value,
			prefill: prefill.value
		});
		trimKeptDrafts(preserveAssetIds);
	}
	function restoreKeptDraft(kept) {
		rejectedDraft.value = null;
		restorePrompt(kept.prompt, kept.attachmentIds.flatMap((id) => assetsById.get(id) ?? []));
		promptOrigin.value = kept.origin;
		starterPrompt.value = kept.starterPrompt;
		prefill.value = kept.prefill;
		insertionPoint.value = {
			textOffset: prompt.value.text.length,
			referenceIndex: prompt.value.references.length
		};
	}
	function activateDraft(key) {
		if (key === activeDraftKey) return;
		draftActivationCount += 1;
		const adoptsCurrentContent = activeDraftKey === null;
		persistDraft(currentDraftKey());
		if (adoptsCurrentContent) draftOwners.delete(NO_DRAFT_KEY);
		const kept = adoptsCurrentContent ? void 0 : keptDrafts.get(key);
		if (kept !== void 0) keptDrafts.delete(key);
		keepActiveDraft(kept?.attachmentIds);
		activeDraftKey = key;
		if (adoptsCurrentContent) return;
		restoreKeptDraft(kept ?? emptyKeptDraft());
	}
	function rekeyDraft(from, to) {
		if (from === to) return;
		for (const captured of activeCaptures) if (captured.draftKey === from) captured.draftKey = to;
		if (activeDraftKey === from) {
			activeDraftKey = to;
			return;
		}
		const kept = keptDrafts.get(from);
		if (!kept) return;
		keptDrafts.delete(from);
		keptDrafts.set(to, kept);
	}
	function restoreKeptDraftSnapshot(key, snapshot) {
		if (key === activeDraftKey || keptDrafts.has(key)) return;
		keptDrafts.set(key, {
			prompt: toKeptPrompt(snapshot.prompt),
			attachmentIds: snapshot.attachments.map(({ id }) => id),
			origin: snapshot.promptOrigin,
			starterPrompt: snapshot.starterPrompt,
			prefill: NO_PREFILL
		});
		trimKeptDrafts();
		persistDraft(key);
	}
	function captureReferenceInsertion(from, to, point) {
		const expectedTrigger = from !== void 0 && to !== void 0 ? prompt.value.text.slice(Math.max(0, from), Math.max(Math.max(0, from), to)) : void 0;
		const captured = {
			draftKey: activeDraftKey,
			activationCount: draftActivationCount,
			from,
			to,
			expectedTrigger,
			insertionPoint: point ?? { ...insertionPoint.value }
		};
		activeCaptures.add(captured);
		for (const entry of activeCaptures) {
			if (activeCaptures.size <= MAX_ACTIVE_CAPTURES) break;
			activeCaptures.delete(entry);
		}
		return captured;
	}
	function isCapturedInsertionLive(captured) {
		return captured.draftKey === activeDraftKey && captured.activationCount === draftActivationCount;
	}
	function insertWorkflowReferenceInDraft(captured, reference) {
		if (!activeCaptures.delete(captured)) return;
		const key = captured.draftKey;
		if (key === activeDraftKey) {
			updateDraft(applyWorkflowReferenceToPrompt(prompt.value, reference, captured));
			return;
		}
		if (key === null) return;
		const kept = keptDrafts.get(key) ?? emptyKeptDraft();
		keptDrafts.delete(key);
		keptDrafts.set(key, {
			...kept,
			prompt: applyWorkflowReferenceToPrompt(kept.prompt, reference, captured)
		});
		trimKeptDrafts();
		persistDraft(key);
	}
	function discardDraft(key) {
		for (const captured of activeCaptures) if (captured.draftKey === key) activeCaptures.delete(captured);
		if (key === activeDraftKey) clearDraft();
		else {
			const owner = draftOwners.get(key);
			if (owner !== void 0) writeSavedDraftFor(owner, null);
			if (keptDrafts.delete(key)) releaseUnusedAssets();
		}
	}
	const savedDraft = useSafeLocalStorage(StorageKeys.agentComposerDraft(getWorkspaceId()), null, { serializer: StorageSerializers.object });
	const savedPendingBackups = useSafeLocalStorage(StorageKeys.agentPendingSendDraft(getWorkspaceId()), null, {
		serializer: StorageSerializers.object,
		flush: "sync",
		listenToStorageChanges: false
	});
	const draftThreadId = ref();
	const draftTabPath = ref();
	function readSavedDrafts() {
		if (savedDraft.value === null) return [];
		const parsed = zSavedDrafts.safeParse(savedDraft.value);
		if (parsed.success) return parsed.data;
		savedDraft.value = null;
		return [];
	}
	function writeSavedDrafts(drafts) {
		savedDraft.value = drafts.length > 0 ? drafts.slice(-20) : null;
	}
	const draftOwners = /* @__PURE__ */ new Map();
	const restoredDraftChats = /* @__PURE__ */ new Set();
	function ownerChatKey(owner) {
		return owner.threadId === null ? `tab:${owner.tabPath ?? ""}` : `thread:${owner.threadId}`;
	}
	function isSavedDraftFor(draft, owner) {
		if (owner.threadId !== null) return draft.threadId === owner.threadId;
		return draft.threadId === null && draft.tabPath === owner.tabPath;
	}
	function writeSavedDraftFor(owner, content) {
		const drafts = readSavedDrafts();
		const others = drafts.filter((entry) => !isSavedDraftFor(entry, owner));
		if (content === null) {
			if (others.length !== drafts.length) writeSavedDrafts(others);
			return;
		}
		const entry = owner.threadId === null && owner.tabPath !== void 0 ? {
			threadId: null,
			tabPath: owner.tabPath,
			...content
		} : {
			threadId: owner.threadId,
			...content
		};
		writeSavedDrafts([...others, entry]);
	}
	function savedContentFor(key) {
		const isCurrent = key === currentDraftKey();
		const kept = isCurrent ? void 0 : keptDrafts.get(key);
		const held = isCurrent ? prompt.value : kept?.prompt;
		if (held === void 0) return null;
		const ownPrefill = isCurrent ? prefill.value : kept?.prefill;
		const source = ownPrefill?.status === "prefilled" && isUntouchedPrefill(ownPrefill, held) ? withoutPrefilledAsk(ownPrefill, held) : held;
		const references = source.references.flatMap((item) => {
			if (item.kind !== "workflow") return [];
			const { kind: _kind, ...reference } = item;
			return [reference];
		});
		if (source.text.trim() === "" && references.length === 0) return null;
		return {
			text: source.text,
			workflowReferences: references
		};
	}
	/** Writes the draft held under `key` through to storage, or removes it. */
	function persistDraft(key) {
		const owner = draftOwners.get(key);
		if (owner !== void 0) writeSavedDraftFor(owner, savedContentFor(key));
	}
	function claimDraftOwner(key, threadId, tabPath) {
		const next = threadId !== null ? { threadId } : tabPath === null ? null : {
			threadId: null,
			tabPath
		};
		const previous = draftOwners.get(key);
		if (previous?.threadId === null && !(next?.threadId === null && next.tabPath === previous.tabPath)) writeSavedDraftFor(previous, null);
		if (next === null) {
			draftOwners.delete(key);
			return;
		}
		if (next.threadId === null) {
			for (const [other, owner] of draftOwners) if (other !== key && owner.threadId === null && owner.tabPath === next.tabPath) draftOwners.delete(other);
		}
		draftOwners.set(key, next);
	}
	const deferredReloadBackups = shallowRef([]);
	function readPendingSendBackups() {
		const parsed = zPendingSendBackups.safeParse(savedPendingBackups.value);
		return parsed.success ? parsed.data : [];
	}
	function writePendingSendBackups(backups) {
		savedPendingBackups.value = backups.length > 0 ? backups.slice(-32) : null;
	}
	function resolveBackupInput(backup) {
		const text = backup.text ?? draftState.value.text;
		const references = backup.workflowReferences ?? workflowReferences.value;
		const expectedText = backup.expectedText ?? composerPromptForSubmission(prompt.value).text.trim();
		if (expectedText === "" && backup.expectedSkillName === void 0 && references.length === 0) return null;
		return {
			...backup.tabPath === void 0 ? {} : { tabPath: backup.tabPath },
			text,
			workflowReferences: references,
			expectedText,
			expectedSkillName: backup.expectedSkillName,
			knownTurnIds: [...backup.knownTurnIds ?? []]
		};
	}
	function holdPendingSendDraft(clientMessageId, backup = {}) {
		const threadId = draftThreadId.value;
		if (threadId === void 0) return;
		const resolved = resolveBackupInput(backup);
		if (resolved === null) return;
		writePendingSendBackups([...readPendingSendBackups().filter((entry) => entry.clientMessageId !== clientMessageId), {
			clientMessageId,
			threadId,
			...resolved
		}]);
	}
	function transferPendingSendDraft(oldClientMessageId, newClientMessageId, threadId) {
		const backups = readPendingSendBackups();
		if (!backups.some((entry) => entry.clientMessageId === oldClientMessageId)) return;
		writePendingSendBackups(backups.map((entry) => entry.clientMessageId === oldClientMessageId ? {
			...entry,
			clientMessageId: newClientMessageId,
			threadId,
			tabPath: threadId === null ? entry.tabPath : void 0
		} : entry));
	}
	function rebindPendingSendDrafts(clientMessageIds, threadId, knownTurnId) {
		if (clientMessageIds.length === 0) return;
		const idSet = new Set(clientMessageIds);
		const backups = readPendingSendBackups();
		if (!backups.some((entry) => idSet.has(entry.clientMessageId))) return;
		writePendingSendBackups(backups.map((entry) => idSet.has(entry.clientMessageId) ? {
			...entry,
			threadId,
			tabPath: void 0,
			knownTurnIds: entry.knownTurnIds.includes(knownTurnId) ? entry.knownTurnIds : [...entry.knownTurnIds, knownTurnId]
		} : entry));
	}
	function clearPendingSendDraft(clientMessageId) {
		const backups = readPendingSendBackups();
		const next = backups.filter((entry) => entry.clientMessageId !== clientMessageId);
		if (next.length !== backups.length) writePendingSendBackups(next);
	}
	function classifyReloadBackups(backups, hydratedTurns) {
		const claimed = /* @__PURE__ */ new Set();
		const matchedIds = /* @__PURE__ */ new Set();
		let latestUnmatched;
		for (const backup of backups) {
			const known = new Set(backup.knownTurnIds);
			const matched = hydratedTurns.find((turn) => !claimed.has(turn.turnId) && !known.has(turn.turnId) && matchesHydratedUserTurn({
				text: backup.expectedText,
				skillName: backup.expectedSkillName,
				workflowReferences: backup.workflowReferences
			}, turn));
			if (matched) {
				claimed.add(matched.turnId);
				matchedIds.add(backup.clientMessageId);
			} else latestUnmatched = backup;
		}
		return {
			matchedIds,
			latestUnmatched
		};
	}
	function reconcilePendingSendDraft(hydratedThreadId, hydratedTurns) {
		const deferred = deferredReloadBackups.value.filter((entry) => entry.threadId === hydratedThreadId);
		if (deferred.length === 0) return;
		deferredReloadBackups.value = deferredReloadBackups.value.filter((entry) => entry.threadId !== hydratedThreadId);
		const { matchedIds: consumedIds, latestUnmatched } = classifyReloadBackups(deferred, hydratedTurns);
		if (latestUnmatched && !hasDraft.value && draftThreadId.value === hydratedThreadId) {
			replaceDraft({
				text: latestUnmatched.text,
				workflowReferences: latestUnmatched.workflowReferences,
				attachments: []
			});
			consumedIds.add(latestUnmatched.clientMessageId);
		}
		if (consumedIds.size === 0) return;
		writePendingSendBackups(readPendingSendBackups().filter((entry) => !consumedIds.has(entry.clientMessageId)));
	}
	watch(draftState, () => persistDraft(currentDraftKey()));
	function discardSavedDraftForThread(threadId) {
		const drafts = readSavedDrafts();
		const next = drafts.filter((entry) => entry.threadId !== threadId);
		if (next.length !== drafts.length) writeSavedDrafts(next);
	}
	/** Moves a new chat's saved draft to the thread that chat became. */
	function rekeySavedDraft(blankDraftKey, threadDraftKey, threadId) {
		const previous = draftOwners.get(blankDraftKey);
		draftOwners.delete(blankDraftKey);
		if (previous?.threadId === null) writeSavedDraftFor(previous, null);
		const owner = { threadId };
		draftOwners.set(threadDraftKey, owner);
		restoredDraftChats.add(ownerChatKey(owner));
		persistDraft(threadDraftKey);
	}
	function discardPendingSendBackupsForThread(threadId) {
		deferredReloadBackups.value = deferredReloadBackups.value.filter((entry) => entry.threadId !== threadId);
		const backups = readPendingSendBackups();
		const next = backups.filter((entry) => entry.threadId !== threadId);
		if (next.length !== backups.length) writePendingSendBackups(next);
	}
	function restoreDeferredBlankBackup(activeTabPath) {
		if (activeTabPath === null) return;
		const matching = deferredReloadBackups.value.filter((entry) => entry.threadId === null && (entry.tabPath === void 0 || activeTabPath === void 0 || entry.tabPath === activeTabPath));
		if (matching.length === 0) return;
		const handledIds = new Set(matching.map((entry) => entry.clientMessageId));
		deferredReloadBackups.value = deferredReloadBackups.value.filter((entry) => !handledIds.has(entry.clientMessageId));
		const latest = matching.at(-1);
		if (latest && !hasDraft.value) {
			replaceDraft({
				text: latest.text,
				workflowReferences: latest.workflowReferences,
				attachments: []
			});
			writePendingSendBackups(readPendingSendBackups().filter((entry) => entry.clientMessageId !== latest.clientMessageId));
		}
	}
	function restoreInitialPendingBackups(threadId, activeTabPath) {
		const parsed = zPendingSendBackups.safeParse(savedPendingBackups.value);
		if (!parsed.success) {
			savedPendingBackups.value = null;
			return;
		}
		const kept = parsed.data.filter((entry) => entry.threadId !== null || entry.tabPath !== void 0 || threadId === null);
		deferredReloadBackups.value = kept;
		if (threadId === null) restoreDeferredBlankBackup(activeTabPath);
	}
	function restoreSavedDraft(owner) {
		const chatKey = ownerChatKey(owner);
		if (restoredDraftChats.has(chatKey)) return;
		restoredDraftChats.add(chatKey);
		if (hasDraft.value) return;
		const saved = readSavedDrafts().findLast((entry) => isSavedDraftFor(entry, owner));
		if (saved === void 0) return;
		replaceDraft({
			text: saved.text,
			workflowReferences: saved.workflowReferences,
			attachments: []
		});
	}
	function trackDraftThread(threadId, activeTabPath) {
		const key = currentDraftKey();
		claimDraftOwner(key, threadId, activeTabPath);
		const owner = draftOwners.get(key);
		if (owner !== void 0) {
			restoreSavedDraft(owner);
			persistDraft(key);
		}
		const chatChanged = threadId !== draftThreadId.value || activeTabPath !== draftTabPath.value;
		if (draftThreadId.value === void 0) {
			if (savedPendingBackups.value !== null) restoreInitialPendingBackups(threadId, activeTabPath);
		} else if (threadId === null && chatChanged) restoreDeferredBlankBackup(activeTabPath);
		draftThreadId.value = threadId;
		draftTabPath.value = activeTabPath;
	}
	return {
		draftState,
		draft,
		attachments,
		workflowReferences,
		prompt,
		nodes,
		selectionModeNodeKeys,
		hasDraft,
		nodeScope,
		promptEpoch,
		promptOrigin,
		starterPrompt,
		errorContext,
		insertionPoint,
		gateHold,
		draftRevision: computed(() => revision.value),
		pendingCaret,
		focusAtEnd,
		clearPendingCaret,
		rejectedDraftUnchanged,
		markRejectedDraft,
		setText,
		prefillGreeting,
		setErrorContext,
		clearErrorContext,
		setInsertionPoint,
		resetPromptHistory,
		applyEditorPrompt,
		resolveSkillMetadata,
		markSuggestedPrompt,
		markNodeAskPrompt,
		replacePrompt,
		restorePrompt,
		replaceDraft,
		setWorkflowReferences,
		removeWorkflowReference,
		removeReference,
		setNodeScope,
		setSkillScope,
		setNodes,
		setSelectionModeNodeKeys,
		addAttachment,
		attachmentsOwning,
		addAttachmentForSource,
		referenceAttachment,
		updateAttachment,
		removeAttachment,
		retainAssets,
		transferRetainedAssets,
		releaseRetainedAssets,
		onAssetPreviewUpdated: assetPreviewUpdated.on,
		releaseUnusedAssets,
		startGateHold,
		startExternalGateHold,
		releaseGateHold,
		cancelGateHold,
		restoreSubmissionMeta,
		holdAssets,
		clearDraft,
		holdPendingSendDraft,
		transferPendingSendDraft,
		rebindPendingSendDrafts,
		clearPendingSendDraft,
		discardPendingSendBackupsForThread,
		discardSavedDraftForThread,
		rekeySavedDraft,
		reconcilePendingSendDraft,
		activateDraft,
		rekeyDraft,
		restoreKeptDraftSnapshot,
		captureReferenceInsertion,
		isCapturedInsertionLive,
		insertWorkflowReferenceInDraft,
		discardDraft,
		trackDraftThread
	};
});
// src/platform/settings/constants/agent.ts
var AGENT_CONSENT_SETTING_ID = "Comfy.AgentPanel.ConsentAccepted";
var AGENT_ONBOARDED_SCOPES_SETTING_ID = "Comfy.AgentPanel.OnboardedScopes";
// src/platform/settings/globalSettingsApi.ts
var GlobalSettingsApiError = class extends Error {
	status;
	constructor(message, status) {
		super(message);
		this.status = status;
		this.name = "GlobalSettingsApiError";
	}
};
function globalSettingsUrl(key) {
	const path = `/global-settings${key ? `/${encodeURIComponent(key)}` : ""}`;
	return `${getComfyApiBaseUrl()}/api${path}`;
}
async function responseBody(response) {
	try {
		return await response.json();
	} catch {
		throw new GlobalSettingsApiError("Global setting returned invalid JSON", response.status);
	}
}
async function refusalBodyOrUndefined(response) {
	return response.json().catch(() => void 0);
}
function refusalError(status, body) {
	const message = `Global setting request failed: ${status}`;
	return sessionRevokedRefusal(message, status, body) ?? new GlobalSettingsApiError(message, status);
}
function sendGlobalSetting(url, init, auth, headers = {}) {
	const request = {
		...init,
		redirect: "error"
	};
	if (typeof auth === "function") return retryingSend(auth)(url, {
		...request,
		headers
	});
	return shouldRemintCloudRequest().then((remint) => fetchWithUnifiedRemint(url, {
		...request,
		headers: {
			...headers,
			...auth
		}
	}, remint));
}
async function storedSetting(response) {
	if (!response.ok) throw refusalError(response.status, await refusalBodyOrUndefined(response));
	const payload = zGlobalSetting.safeParse(await responseBody(response));
	if (!payload.success) throw new GlobalSettingsApiError("Global setting returned an invalid response", response.status);
	return payload.data;
}
async function getGlobalSetting(key, auth) {
	const response = await sendGlobalSetting(globalSettingsUrl(key), { cache: "no-store" }, auth);
	if (response.status === 404) {
		const error = zErrorResponse.safeParse(await responseBody(response));
		if (error.success && error.data.code === "NOT_FOUND") return void 0;
	}
	return storedSetting(response);
}
async function setGlobalSetting(setting, auth) {
	return storedSetting(await sendGlobalSetting(globalSettingsUrl(), {
		method: "POST",
		body: JSON.stringify(setting)
	}, auth, { "Content-Type": "application/json" }));
}
// src/workbench/extensions/agent/stores/agent/agentConsentStore.ts
var AgentConsentAuthenticationError = class extends Error {
	credentialRail;
	name = "AgentConsentAuthenticationError";
	constructor(message, credentialRail) {
		super(message);
		this.credentialRail = credentialRail;
	}
};
/** Report tags naming the credential rail that left a consent read or write without auth. */
function agentConsentErrorTags(error) {
	return error instanceof AgentConsentAuthenticationError && error.credentialRail ? { credential_rail: error.credentialRail } : void 0;
}
var useAgentConsentStore = defineStore("agentConsent", () => {
	const workspaceStore = useTeamWorkspaceStore();
	const { resolvedUserInfo } = useCurrentUser();
	const loadedIdentity = ref(null);
	const acceptedIdentity = ref(null);
	const checkSettled = ref(false);
	const checkFailed = ref(false);
	const confirmedAcceptances = ref(0);
	const isChecking = computed(() => Boolean(currentUserId()) && !checkSettled.value);
	let session = 0;
	let pendingLoad = null;
	function currentUserId() {
		return resolvedUserInfo.value?.id;
	}
	function currentIdentity() {
		const userId = currentUserId();
		const workspaceId = workspaceStore.activeWorkspaceId;
		if (!userId || !workspaceId || workspaceStore.isSwitching) return null;
		return JSON.stringify([
			userId,
			workspaceId,
			workspaceStore.workspaceTransitionGeneration
		]);
	}
	const identity = computed(currentIdentity);
	const accepted = computed(() => currentIdentity() !== null && acceptedIdentity.value === currentIdentity());
	watch(currentIdentity, () => {
		session += 1;
		pendingLoad = null;
		loadedIdentity.value = null;
		acceptedIdentity.value = null;
		checkSettled.value = false;
		checkFailed.value = false;
	}, { flush: "sync" });
	async function ensureScope() {
		const initialSession = session;
		const initialUserId = currentUserId();
		try {
			return await resolveScope();
		} catch (error) {
			if (session === initialSession && currentUserId() === initialUserId) {
				checkSettled.value = true;
				checkFailed.value = true;
			}
			throw error;
		}
	}
	async function resolveScope() {
		const userId = currentUserId();
		if (!userId) throw new AgentConsentAuthenticationError("Comfy account authentication is required");
		const generation = workspaceStore.workspaceTransitionGeneration;
		if (!workspaceStore.activeWorkspaceId && !workspaceStore.isSwitching) await workspaceStore.initialize();
		if (currentUserId() !== userId || workspaceStore.workspaceTransitionGeneration !== generation || workspaceStore.isSwitching) return null;
		const scope = currentIdentity();
		if (!scope) throw new AgentConsentAuthenticationError("Comfy workspace authentication is required");
		return scope;
	}
	function stillOwns(sessionId, identity) {
		return session === sessionId && currentIdentity() === identity;
	}
	async function requireAuth(sessionId, identity) {
		const auth = (webSessionRequests() ? await webSessionSend() : void 0) ?? await agentSettingsAuthHeader();
		if (!stillOwns(sessionId, identity)) return null;
		if (!auth) throw new AgentConsentAuthenticationError("Comfy account authentication is required", agentSettingsCredentialRail());
		return auth;
	}
	async function readConsent(sessionId, identity) {
		try {
			const auth = await requireAuth(sessionId, identity);
			if (!auth) return false;
			const stored = await getGlobalSetting(AGENT_CONSENT_SETTING_ID, auth);
			if (!stillOwns(sessionId, identity)) return false;
			if (loadedIdentity.value === identity) return accepted.value;
			loadedIdentity.value = identity;
			acceptedIdentity.value = stored?.value === true ? identity : null;
			checkFailed.value = false;
			return accepted.value;
		} catch (error) {
			if (!stillOwns(sessionId, identity)) return false;
			checkFailed.value = true;
			throw error;
		} finally {
			if (stillOwns(sessionId, identity)) checkSettled.value = true;
		}
	}
	async function load() {
		const identity = await ensureScope();
		if (!identity) return false;
		if (loadedIdentity.value === identity) return accepted.value;
		if (pendingLoad?.identity === identity) return pendingLoad.result;
		const result = readConsent(session, identity);
		const request = {
			identity,
			result
		};
		pendingLoad = request;
		try {
			return await result;
		} finally {
			if (pendingLoad === request) pendingLoad = null;
		}
	}
	async function accept(expectedIdentity) {
		const identity = await ensureScope();
		if (!identity) return false;
		if (expectedIdentity && identity !== expectedIdentity) return false;
		const sessionId = session;
		try {
			const auth = await requireAuth(sessionId, identity);
			if (!auth) return false;
			await setGlobalSetting({
				key: AGENT_CONSENT_SETTING_ID,
				value: true
			}, auth);
			if (!stillOwns(sessionId, identity)) return false;
			loadedIdentity.value = identity;
			acceptedIdentity.value = identity;
			checkSettled.value = true;
			confirmedAcceptances.value += 1;
			return true;
		} catch (error) {
			if (!stillOwns(sessionId, identity)) return false;
			throw error;
		}
	}
	return {
		accepted,
		checkFailed,
		confirmedAcceptances,
		identity,
		isChecking,
		ensureScope,
		load,
		accept
	};
});
export { composerPromptForSend as a, sameComposerReferenceOrder as c, nodeReferenceText as d, composerReferenceKey as f, useCanvasSelection as h, useAgentComposerStore as i, agentMessageText as l, selectedNodeKey as m, useAgentConsentStore as n, composerPromptForSubmission as o, composerReferenceName as p, AGENT_ONBOARDED_SCOPES_SETTING_ID as r, promptSkillCount as s, agentConsentErrorTags as t, assetReferenceText as u };
