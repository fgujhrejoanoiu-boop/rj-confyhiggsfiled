import "./rolldown-runtime-BRpiWFbD.js";
import { s as uniq, t as buildTree } from "./treeUtil-CvZUKZzY.js";
import { nt as isArrayLikeObject, r as useDialogService } from "./dialogService-BYfPDCyq.js";
import { l as cloneDeep, t as iteratee, u as identity } from "./iteratee-mbu4VF3U.js";
import { t as isArrayLike } from "./isArrayLike-CYjZQ44x.js";
import { Qn as useAsyncState, Vr as createEventHook, Xr as until } from "./vendor-reka-ui-CdjMsLQH.js";
import { Bt as shallowRef, Lt as ref, Nt as markRaw, P as computed, Rt as shallowReactive, St as watch, Vt as toRaw, d as defineStore } from "./vendor-vue-core-xxWoVcO6.js";
import { t as assert } from "./assert-DvgcKY-c.js";
import { f as t } from "./i18n-OvyeX6hR.js";
import { t as safeLocalStorage } from "./safeStorage-BBAnGJwN.js";
import { t as useToast } from "./toastStore-CzWiSO09.js";
import { C as isValidUuid, g as getPathDetails, p as generateUUID } from "./formatUtil-CVVfOH6u.js";
import { t as useSettingStore } from "./settingStore-BaLbTeox.js";
import { i as reportError } from "./reportError-CUQVjaiG.js";
import { n as useApp } from "./appInstance-r1LPhlrK.js";
import { E as writePayload, Q as getWorkspaceId, b as readPayload, c as deletePayload, f as isStorageAvailable, m as measureLocalStorage, s as deleteOrphanPayloads, tt as hashPath, u as getPayloadKeys, v as readIndex, w as writeIndex } from "./storageIO-BoX-YI3j.js";
import { $t as parseNodeId, Ct as LGraphEventMode, Gt as graphScopeOf, Ht as parseNodeExecutionId, It as createLeafNodeExecutionId, Jt as useLinkStore, L as isSubgraph, Rt as createNodeLocatorId, Ut as parseNodeLocatorId, Wt as tryNormalizeNodeExecutionId } from "./graphTraversalUtil-DQ0GPUCP.js";
import { Xn as withGraphIntentSourceForRootGraph, gr as useThemeStore, or as parseWidgetId } from "./litegraph-CwPlehmj.js";
import { n as api, u as UnauthorizedError } from "./api-DTnuz4nY.js";
import { t as validateComfyWorkflow } from "./workflowSchema-B6huQDkk.js";
import { t as isPlainObject } from "./isPlainObject-CdSPyrbw.js";
// node_modules/.pnpm/es-toolkit@1.49.0/node_modules/es-toolkit/dist/array/maxBy.mjs
/**
* Finds the element in an array that has the maximum value when applying
* the `getValue` function to each element.
*
* @template T - The type of elements in the array.
* @param items The array of elements to search.
* @param getValue A function that selects a numeric value from each element.
* @returns The element with the maximum value as determined by the `getValue` function,
* or `undefined` if the array is empty.
* @example
* maxBy([{ a: 1 }, { a: 2 }, { a: 3 }], x => x.a); // Returns: { a: 3 }
* maxBy([], x => x.a); // Returns: undefined
* maxBy([3, NaN, 1], x => x); // Returns: NaN (NaN propagates, matching Math.max)
* maxBy(
*   [
*     { name: 'john', age: 30 },
*     { name: 'jane', age: 28 },
*     { name: 'joe', age: 26 },
*   ],
*   x => x.age
* ); // Returns: { name: 'john', age: 30 }
*/
function maxBy(items, getValue) {
	if (items.length === 0) return;
	let maxElement = items[0];
	let max = -Infinity;
	for (let i = 0; i < items.length; i++) {
		const element = items[i];
		const value = getValue(element, i, items);
		if (Number.isNaN(value)) return element;
		if (value > max) {
			max = value;
			maxElement = element;
		}
	}
	return maxElement;
}
// node_modules/.pnpm/es-toolkit@1.49.0/node_modules/es-toolkit/dist/math/range.mjs
/**
* Returns an array of numbers from `start` (inclusive) to `end` (exclusive), incrementing by `step`.
*
* @param start - The starting number of the range (inclusive).
* @param end - The end number of the range (exclusive).
* @param step - The step value for the range.
* @returns An array of numbers from `start` (inclusive) to `end` (exclusive) with the specified `step`.
* @throws {Error} Throws an error if the step value is not a non-zero integer.
*
* @example
* // Returns [0, 1, 2, 3]
* range(4);
*
* @example
* // Returns [0, -1, -2, -3]
* range(0, -4, -1);
*/
function range(start, end, step = 1) {
	if (end == null) {
		end = start;
		start = 0;
	}
	if (!Number.isInteger(step) || step === 0) throw new Error(`The step value must be a non-zero integer.`);
	const length = Math.max(Math.ceil((end - start) / step), 0);
	const result = new Array(length);
	for (let i = 0; i < length; i++) result[i] = start + i * step;
	return result;
}
// node_modules/.pnpm/es-toolkit@1.49.0/node_modules/es-toolkit/dist/compat/array/flatten.mjs
function flatten(value, depth = 1) {
	const result = [];
	const flooredDepth = Math.floor(depth);
	if (!isArrayLike(value)) return result;
	const recursive = (arr, currentDepth) => {
		for (let i = 0; i < arr.length; i++) {
			const item = arr[i];
			if (currentDepth < flooredDepth && (Array.isArray(item) || Boolean(item?.[Symbol.isConcatSpreadable]) || item !== null && typeof item === "object" && Object.prototype.toString.call(item) === "[object Arguments]")) if (Array.isArray(item)) recursive(item, currentDepth + 1);
			else recursive(Array.from(item), currentDepth + 1);
			else result.push(item);
		}
	};
	recursive(Array.from(value), 0);
	return result;
}
// node_modules/.pnpm/es-toolkit@1.49.0/node_modules/es-toolkit/dist/compat/array/map.mjs
function map(collection, _iteratee) {
	if (!collection) return [];
	const keys = isArrayLike(collection) || Array.isArray(collection) ? range(0, collection.length) : Object.keys(collection);
	const iteratee$1 = iteratee(_iteratee ?? identity);
	const result = new Array(keys.length);
	for (let i = 0; i < keys.length; i++) {
		const key = keys[i];
		const value = collection[key];
		result[i] = iteratee$1(value, key, collection);
	}
	return result;
}
// node_modules/.pnpm/es-toolkit@1.49.0/node_modules/es-toolkit/dist/compat/array/flatMapDepth.mjs
/**
* Creates a flattened array of values by running each element through iteratee and flattening the mapped results up to depth times.
*
* @template T, R
* @param collection - The array or object to iterate over.
* @param [iteratee] - The function that produces the new array elements.
* @param [depth=1] - The maximum recursion depth.
* @returns A new array that has been flattened up to the specified depth.
*
* @example
* flatMapDepth([1, 2, 3], n => [[n, n]], 2);
* // => [1, 1, 2, 2, 3, 3]
*/
function flatMapDepth(collection, iteratee$1 = identity, depth = 1) {
	if (collection == null) return [];
	return flatten(map(collection, iteratee(iteratee$1)), depth);
}
// node_modules/.pnpm/es-toolkit@1.49.0/node_modules/es-toolkit/dist/compat/array/union.mjs
/**
* This function takes multiple arrays and returns a new array containing only the unique values
* from all input arrays, preserving the order of their first occurrence.
*
* @template T - The type of elements in the arrays.
* @param arrays - The arrays to inspect.
* @returns Returns the new array of combined unique values.
*
* @example
* // Returns [2, 1]
* union([2], [1, 2]);
*
* @example
* // Returns [2, 1, 3]
* union([2], [1, 2], [2, 3]);
*
* @example
* // Returns [1, 3, 2, [5], [4]] (does not deeply flatten nested arrays)
* union([1, 3, 2], [1, [5]], [2, [4]]);
*
* @example
* // Returns [0, 2, 1] (ignores non-array values like 3 and { '0': 1 })
* union([0], 3, { '0': 1 }, null, [2, 1]);
* @example
* // Returns [0, 'a', 2, 1] (treats array-like object { 0: 'a', length: 1 } as a valid array)
* union([0], { 0: 'a', length: 1 }, [2, 1]);
*/
function union(...arrays) {
	return uniq(flatMapDepth(arrays.filter(isArrayLikeObject), (v) => Array.from(v), 1));
}
// src/platform/workflow/persistence/draftSaveFailureToast.ts
var memoryOnlyFailureShown = false;
/** Shows the failed-draft toast; only once per page while storage is memory-only. */
function showDraftSaveFailedToast() {
	if (!safeLocalStorage.isPersistent) {
		if (memoryOnlyFailureShown) return;
		memoryOnlyFailureShown = true;
	}
	useToast().error(t("g.error"), { description: t("toastMessages.failedToSaveDraft") });
}
// src/platform/workflow/core/utils/workflowId.ts
function hasWorkflowId(workflowData) {
	return isValidUuid(workflowData.id);
}
function getLegacyWorkflowId(id) {
	return id && !isValidUuid(id) ? id : void 0;
}
function ensureWorkflowId(workflowData, fallbackId) {
	if (hasWorkflowId(workflowData)) return workflowData;
	return {
		...workflowData,
		id: isValidUuid(fallbackId) ? fallbackId : generateUUID()
	};
}
function areWorkflowIdsEquivalent(existingId, incomingId, existingLegacyId) {
	if (isValidUuid(existingId) && isValidUuid(incomingId)) return existingId.toLowerCase() === incomingId.toLowerCase();
	const incomingLegacyId = getLegacyWorkflowId(incomingId);
	if (incomingLegacyId) return incomingLegacyId === existingLegacyId || incomingLegacyId === existingId;
	return !existingId || !incomingId;
}
// src/platform/workflow/persistence/base/draftCacheV2.ts
/**
* @returns `path`'s existing draft key, otherwise one absent from `index.entries`.
*/
function resolveDraftKey(index, path) {
	const existing = Object.entries(index.entries).find(([, entry]) => typeof entry === "object" && entry !== null && "path" in entry && entry.path === path)?.[0];
	if (existing !== void 0) return existing;
	const hash = hashPath(path);
	const taken = (key) => Object.hasOwn(index.entries, key);
	if (!taken(hash)) return hash;
	let key = `${hash}:${path}`;
	for (let suffix = 2; taken(key); suffix++) key = `${hash}:${path}:${suffix}`;
	return key;
}
/** Adopts stored owners until `path` resolves to an available or owned slot. */
function adoptContendedSlot(cached, stored, path) {
	if (!stored) return cached;
	const storedByKey = stored.entries;
	let index = cached;
	for (;;) {
		const draftKey = resolveDraftKey(index, path);
		const owner = storedByKey[draftKey];
		if (!owner || owner.path === path) return index;
		index = {
			v: 2,
			updatedAt: Date.now(),
			order: index.order.includes(draftKey) ? index.order : [...index.order, draftKey],
			entries: {
				...index.entries,
				[draftKey]: owner
			}
		};
	}
}
/**
* Creates an empty draft index.
*/
function createEmptyIndex() {
	return {
		v: 2,
		updatedAt: Date.now(),
		order: [],
		entries: {}
	};
}
/**
* Moves a draft key to the end of the LRU order (most recently used).
*/
function touchOrder(order, draftKey) {
	return [...order.filter((key) => key !== draftKey), draftKey];
}
/**
* Adds or updates a draft entry in the index.
* Handles LRU eviction if over the limit.
*
* @returns Object with updated index and list of evicted draft keys
*/
function upsertEntry(index, path, meta, limit = 32, draftKey = resolveDraftKey(index, path)) {
	const effectiveLimit = Math.max(1, limit);
	const entries = {
		...index.entries,
		[draftKey]: {
			...meta,
			path
		}
	};
	const touchedOrder = touchOrder(index.order, draftKey);
	const evicted = [];
	let evictCount = 0;
	while (touchedOrder.length - evictCount > effectiveLimit) {
		const oldest = touchedOrder[evictCount];
		if (oldest && oldest !== draftKey) {
			delete entries[oldest];
			evicted.push(oldest);
		}
		evictCount++;
	}
	const finalOrder = touchedOrder.slice(evictCount);
	return {
		index: {
			v: 2,
			updatedAt: Date.now(),
			order: finalOrder,
			entries
		},
		evicted
	};
}
/**
* Removes a draft entry from the index.
*
* @returns Object with updated index and the removed draft key (if any)
*/
function removeEntry(index, path) {
	const draftKey = resolveDraftKey(index, path);
	if (!(draftKey in index.entries)) return {
		index,
		removedKey: null
	};
	const entries = { ...index.entries };
	delete entries[draftKey];
	return {
		index: {
			v: 2,
			updatedAt: Date.now(),
			order: index.order.filter((key) => key !== draftKey),
			entries
		},
		removedKey: draftKey
	};
}
/**
* Re-points a draft from one path to another (rename operation), keeping its
* slot. Updates index recency only; callers keep the payload timestamp
* unchanged.
*
* @returns Object with updated index and keys involved, or null when `oldPath`
* has no draft or `newPath` has its own.
*/
function moveEntry(index, oldPath, newPath, newName) {
	const entriesByKey = index.entries;
	const draftKey = resolveDraftKey(index, oldPath);
	const entry = entriesByKey[draftKey];
	if (!entry) return null;
	const occupant = getEntryByPath(index, newPath);
	if (occupant && occupant !== entry) return null;
	return {
		index: {
			v: 2,
			updatedAt: Date.now(),
			order: touchOrder(index.order, draftKey),
			entries: {
				...index.entries,
				[draftKey]: {
					...entry,
					path: newPath,
					name: newName,
					updatedAt: Date.now()
				}
			}
		},
		oldKey: draftKey,
		newKey: draftKey
	};
}
/**
* Gets the most recently used draft key.
*/
function getMostRecentKey(index) {
	return index.order.length > 0 ? index.order[index.order.length - 1] : null;
}
/**
* Gets entry metadata by path.
*/
function getEntryByPath(index, path) {
	const draftKey = resolveDraftKey(index, path);
	return index.entries[draftKey] ?? null;
}
/**
* Removes entries from index that don't have corresponding payloads.
* Used for index/payload drift recovery.
*
* @param index - The draft index
* @param existingPayloadKeys - Set of draft keys that have payloads in storage
* @returns Updated index with orphaned entries removed
*/
function removeOrphanedEntries(index, existingPayloadKeys) {
	const entries = {};
	const order = [];
	const entriesByKey = index.entries;
	for (const key of index.order) {
		const entry = entriesByKey[key];
		if (existingPayloadKeys.has(key) && entry) {
			entries[key] = entry;
			order.push(key);
		}
	}
	return {
		v: 2,
		updatedAt: Date.now(),
		order,
		entries
	};
}
// src/platform/workflow/persistence/stores/workflowDraftStoreV2.ts
var useWorkflowDraftStoreV2 = defineStore("workflowDraftV2", () => {
	const indexCacheByWorkspace = ref({});
	const lineageByDraft = /* @__PURE__ */ new Map();
	const pendingLineageByPath = /* @__PURE__ */ new Map();
	const reportedQuotaByDraft = /* @__PURE__ */ new Set();
	const authSubject = ref(void 0);
	/**
	* Gets the current workspace ID fresh (not cached).
	* This ensures operations use the correct workspace after switches.
	*/
	function currentWorkspaceId() {
		const workspaceId = getWorkspaceId();
		const subject = authSubject.value;
		if (subject === void 0) return workspaceId;
		return `${encodeURIComponent(subject ?? "unauthenticated")}:${workspaceId}`;
	}
	function setAuthSubject(subject) {
		authSubject.value = subject;
	}
	function lineageKey(workspaceId, draftKey) {
		return `${workspaceId}:${draftKey}`;
	}
	function payloadFor(workspaceId, draftKey, path, data, updatedAt) {
		const lineage = lineageByDraft.get(lineageKey(workspaceId, draftKey)) ?? pendingLineageByPath.get(lineageKey(workspaceId, path)) ?? readPayload(workspaceId, draftKey)?.lineage;
		return {
			data,
			updatedAt,
			...lineage && { lineage }
		};
	}
	/**
	* Loads the index from localStorage or creates empty.
	*/
	function loadIndex() {
		const workspaceId = currentWorkspaceId();
		const cached = getCachedIndex(workspaceId);
		if (cached) return cached;
		const stored = readIndex(workspaceId);
		if (stored) {
			const cleaned = removeOrphanedEntries(stored, new Set(getPayloadKeys(workspaceId)));
			indexCacheByWorkspace.value[workspaceId] = cleaned;
			const indexKeys = new Set(cleaned.order);
			deleteOrphanPayloads(workspaceId, indexKeys);
			return cleaned;
		}
		const emptyIndex = createEmptyIndex();
		indexCacheByWorkspace.value[workspaceId] = emptyIndex;
		return emptyIndex;
	}
	function getCachedIndex(workspaceId) {
		return indexCacheByWorkspace.value[workspaceId];
	}
	function ownedIndex(workspaceId, path) {
		return adoptContendedSlot(loadIndex(), readIndex(workspaceId), path);
	}
	function rekeyLineage(workspaceId, fromKey, toKey) {
		if (fromKey === toKey) return;
		const lineage = lineageByDraft.get(lineageKey(workspaceId, fromKey));
		if (!lineage) return;
		lineageByDraft.delete(lineageKey(workspaceId, fromKey));
		lineageByDraft.set(lineageKey(workspaceId, toKey), lineage);
	}
	/**
	* Persists the current index to localStorage.
	*/
	function persistIndex(index) {
		const workspaceId = currentWorkspaceId();
		indexCacheByWorkspace.value[workspaceId] = index;
		return writeIndex(workspaceId, index);
	}
	function commitDraftIndex(index, previousIndex, draftKey, previousPayload) {
		let written = false;
		try {
			written = persistIndex(index);
			return written;
		} finally {
			if (!written) {
				const workspaceId = currentWorkspaceId();
				if (previousPayload) writePayload(workspaceId, draftKey, previousPayload);
				else deletePayload(workspaceId, draftKey);
				persistIndex(previousIndex);
			}
		}
	}
	function saveDraft(path, data, meta, { evict = true, minUpdatedAt = 0 } = {}) {
		if (!isStorageAvailable()) return false;
		const workspaceId = currentWorkspaceId();
		const now = Math.max(Date.now(), minUpdatedAt);
		const cached = evict ? loadIndex() : readIndex(workspaceId) ?? createEmptyIndex();
		const index = adoptContendedSlot(cached, readIndex(workspaceId), path);
		const draftKey = resolveDraftKey(index, path);
		if (index !== cached) rekeyLineage(workspaceId, resolveDraftKey(cached, path), draftKey);
		const draftId = lineageKey(workspaceId, draftKey);
		const { index: newIndex } = upsertEntry(index, path, {
			...meta,
			updatedAt: now
		}, Number.POSITIVE_INFINITY, draftKey);
		const previousPayload = readPayload(workspaceId, draftKey);
		if (!writePayload(workspaceId, draftKey, payloadFor(workspaceId, draftKey, path, data, now))) {
			reportQuotaExhausted(draftId, index, payloadByteSize(data), "payload");
			return false;
		}
		if (!commitDraftIndex(newIndex, index, draftKey, previousPayload)) {
			reportQuotaExhausted(draftId, index, payloadByteSize(data), "index");
			return false;
		}
		pendingLineageByPath.delete(lineageKey(workspaceId, path));
		reportedQuotaByDraft.delete(draftId);
		return true;
	}
	function getIndexEntry(index, key) {
		return index.entries[key];
	}
	/**
	* Approximates the UTF-8 byte size of the envelope `writePayload` actually
	* stores. We hard-code `updatedAt: 0` rather than the real timestamp because
	* the missing ~12 bytes are noise compared to the kilobyte-scale workflow
	* payload this telemetry exists to measure.
	*/
	function payloadByteSize(data) {
		return new TextEncoder().encode(JSON.stringify({
			data,
			updatedAt: 0
		})).length;
	}
	function reportQuotaExhausted(draftId, index, payloadBytes, writeTarget) {
		if (reportedQuotaByDraft.has(draftId)) return;
		reportedQuotaByDraft.add(draftId);
		reportError(/* @__PURE__ */ new Error("localStorage quota exhausted while saving workflow draft"), {
			surface: "graph",
			errorType: "storage_quota_exhausted",
			level: "warning",
			tags: { store: "workflowDraftStoreV2" },
			context: {
				remainingDrafts: index.order.length,
				incomingPayloadBytes: payloadBytes,
				writeTarget,
				...measureLocalStorage()
			}
		});
	}
	/**
	* Removes a draft.
	*/
	function removeDraft(path) {
		const workspaceId = currentWorkspaceId();
		const index = ownedIndex(workspaceId, path);
		const draftId = lineageKey(workspaceId, resolveDraftKey(index, path));
		const { index: newIndex, removedKey } = removeEntry(index, path);
		reportedQuotaByDraft.delete(draftId);
		if (removedKey) {
			deletePayload(workspaceId, removedKey);
			lineageByDraft.delete(lineageKey(workspaceId, removedKey));
			persistIndex(newIndex);
		}
	}
	/**
	* Moves a draft from one path to another (rename).
	*/
	function moveDraft(oldPath, newPath, name) {
		const workspaceId = currentWorkspaceId();
		const index = ownedIndex(workspaceId, oldPath);
		movePendingLineage(workspaceId, index, oldPath, newPath);
		const result = moveEntry(index, oldPath, newPath, name);
		if (result) {
			persistIndex(result.index);
			reportedQuotaByDraft.delete(lineageKey(workspaceId, result.oldKey));
		}
	}
	function movePendingLineage(workspaceId, index, oldPath, newPath) {
		const parkedKey = lineageKey(workspaceId, oldPath);
		const parked = pendingLineageByPath.get(parkedKey);
		if (!parked) return;
		pendingLineageByPath.delete(parkedKey);
		if (!getEntryByPath(index, newPath)) pendingLineageByPath.set(lineageKey(workspaceId, newPath), parked);
	}
	function getDraft(path, { fresh = false } = {}) {
		const workspaceId = currentWorkspaceId();
		const index = fresh ? readIndex(workspaceId) : ownedIndex(workspaceId, path);
		if (!index) return null;
		const entry = getEntryByPath(index, path);
		if (entry?.path !== path) return null;
		const draftKey = resolveDraftKey(index, path);
		if (!index.order.includes(draftKey)) return null;
		const payload = readPayload(workspaceId, draftKey);
		if (!payload) {
			if (!fresh) removeDraft(path);
			return null;
		}
		if (payload.lineage) lineageByDraft.set(lineageKey(workspaceId, draftKey), payload.lineage);
		return {
			data: payload.data,
			name: entry.name,
			isTemporary: entry.isTemporary,
			updatedAt: payload.updatedAt,
			lineage: payload.lineage
		};
	}
	function setLineage(path, lineage) {
		const workspaceId = currentWorkspaceId();
		const index = ownedIndex(workspaceId, path);
		if (!getEntryByPath(index, path)) {
			pendingLineageByPath.set(lineageKey(workspaceId, path), lineage);
			return;
		}
		const draftKey = resolveDraftKey(index, path);
		lineageByDraft.set(lineageKey(workspaceId, draftKey), lineage);
		const payload = readPayload(workspaceId, draftKey);
		if (payload && (payload.lineage?.workflowId !== lineage.workflowId || payload.lineage.lineageSeq !== lineage.lineageSeq)) writePayload(workspaceId, draftKey, {
			...payload,
			lineage
		});
	}
	/**
	* Marks a draft as recently used without rewriting its payload.
	*/
	function markDraftUsed(path) {
		const index = loadIndex();
		if (!getEntryByPath(index, path)) return;
		const draftKey = resolveDraftKey(index, path);
		persistIndex({
			...index,
			updatedAt: Date.now(),
			order: touchOrder(index.order, draftKey)
		});
	}
	/**
	* Gets the most recent draft path.
	*/
	function getMostRecentPath() {
		const index = loadIndex();
		const key = getMostRecentKey(index);
		if (!key) return null;
		return getIndexEntry(index, key)?.path ?? null;
	}
	async function tryLoadGraph(payload, workflowName, isCurrent, onFailure) {
		if (!payload) return false;
		try {
			const workflow = JSON.parse(payload);
			if (isCurrent?.() === false) return false;
			await useApp().loadGraphData(workflow, true, true, workflowName, { opening: "reopened" });
			return true;
		} catch (err) {
			console.error("Failed to load persisted workflow", err);
			onFailure?.();
			return false;
		}
	}
	async function loadDraft(path, isCurrent) {
		const draft = getDraft(path);
		if (!draft) return false;
		const loaded = await tryLoadGraph(draft.data, draft.name, isCurrent, () => {
			removeDraft(path);
		});
		if (loaded) markDraftUsed(path);
		return loaded;
	}
	async function loadPersistedWorkflow(options) {
		const { preferredPath, fallbackToLatestDraft = false, isCurrent } = options;
		if (preferredPath && await loadDraft(preferredPath, isCurrent)) return true;
		if (fallbackToLatestDraft && isCurrent?.() !== false) {
			const mostRecent = getMostRecentPath();
			if (mostRecent && await loadDraft(mostRecent, isCurrent)) return true;
		}
		return false;
	}
	/**
	* Resets the store (clears in-memory cache for current workspace).
	*/
	function reset() {
		const workspaceId = currentWorkspaceId();
		delete indexCacheByWorkspace.value[workspaceId];
		for (const key of lineageByDraft.keys()) if (key.startsWith(`${workspaceId}:`)) lineageByDraft.delete(key);
		for (const key of pendingLineageByPath.keys()) if (key.startsWith(`${workspaceId}:`)) pendingLineageByPath.delete(key);
		for (const key of reportedQuotaByDraft) if (key.startsWith(`${workspaceId}:`)) reportedQuotaByDraft.delete(key);
	}
	return {
		setAuthSubject,
		getScope: currentWorkspaceId,
		saveDraft,
		removeDraft,
		moveDraft,
		markDraftUsed,
		getDraft,
		setLineage,
		getMostRecentPath,
		loadPersistedWorkflow,
		reset
	};
});
// src/utils/positionBounds.ts
function calculatePositionExtents(items) {
	let minX = Infinity;
	let minY = Infinity;
	let maxX = -Infinity;
	let maxY = -Infinity;
	for (const item of items) {
		if (!item.pos || !item.size) continue;
		const x = item.pos[0];
		const y = item.pos[1];
		const width = item.size[0];
		const height = item.size[1];
		if (![
			x,
			y,
			width,
			height
		].every(Number.isFinite)) continue;
		minX = Math.min(minX, x);
		minY = Math.min(minY, y);
		maxX = Math.max(maxX, x + width);
		maxY = Math.max(maxY, y + height);
	}
	return minX === Infinity ? null : {
		minX,
		minY,
		maxX,
		maxY
	};
}
function createPositionBounds(items, padding) {
	if (!Number.isFinite(padding)) return null;
	const extents = calculatePositionExtents(items);
	if (!extents) return null;
	const { minX, minY, maxX, maxY } = extents;
	return [
		minX - padding,
		minY - padding,
		maxX - minX + padding * 2,
		maxY - minY + padding * 2
	];
}
// src/renderer/core/spatial/boundsCalculator.ts
/**
* Calculate the spatial bounding box of positioned nodes
*/
function calculateNodeBounds(nodes) {
	const extents = calculatePositionExtents(nodes);
	if (!extents) return null;
	const { minX, minY, maxX, maxY } = extents;
	return {
		minX,
		minY,
		maxX,
		maxY,
		width: maxX - minX,
		height: maxY - minY
	};
}
/**
* Enforce minimum viewport dimensions for better visualization
*/
function enforceMinimumBounds(bounds, minWidth = 2500, minHeight = 2e3) {
	let { minX, minY, maxX, maxY, width, height } = bounds;
	if (width < minWidth) {
		const padding = (minWidth - width) / 2;
		minX -= padding;
		maxX += padding;
		width = minWidth;
	}
	if (height < minHeight) {
		const padding = (minHeight - height) / 2;
		minY -= padding;
		maxY += padding;
		height = minHeight;
	}
	return {
		minX,
		minY,
		maxX,
		maxY,
		width,
		height
	};
}
/**
* Calculate the scale factor to fit bounds within a viewport
*/
function calculateMinimapScale(bounds, viewportWidth, viewportHeight, padding = .9) {
	if (bounds.width === 0 || bounds.height === 0) return 1;
	const scaleX = viewportWidth / bounds.width;
	const scaleY = viewportHeight / bounds.height;
	return Math.min(scaleX, scaleY) * padding;
}
// src/renderer/extensions/minimap/data/minimapExecutionState.ts
function getMinimapExecutionStates(progressStates, subgraphId) {
	const states = /* @__PURE__ */ new Map();
	for (const [locatorId, progress] of Object.entries(progressStates)) {
		const locator = parseNodeLocatorId(locatorId);
		if (locator?.subgraphUuid === subgraphId) states.set(locator.localNodeId, progress.state);
	}
	return states;
}
// src/renderer/extensions/minimap/data/MinimapDataSource.ts
var MinimapDataSource = class {
	graph;
	nodeProgressStates;
	constructor(graph, nodeProgressStates = {}) {
		this.graph = graph;
		this.nodeProgressStates = nodeProgressStates;
	}
	nodes = null;
	getNodes() {
		this.nodes ??= this.buildNodes();
		return this.nodes;
	}
	buildNodes() {
		const graph = this.graph;
		if (!graph) return [];
		const executionStates = getMinimapExecutionStates(this.nodeProgressStates, graph.isRootGraph ? null : graph.id);
		return graph._nodes.map((node) => {
			const [width, height] = node.renderingSize;
			const executionState = executionStates.get(node.id) ?? null;
			return {
				id: node.id,
				x: node.pos[0],
				y: node.pos[1],
				width,
				height,
				bgcolor: node.bgcolor,
				mode: node.mode,
				hasErrors: node.has_errors,
				executionState
			};
		});
	}
	getLinks() {
		const graph = this.graph;
		if (!graph) return [];
		const linkStore = useLinkStore();
		const scope = graphScopeOf(graph);
		const links = [];
		const nodeMap = new Map(this.getNodes().map((node) => [node.id, node]));
		for (const link of linkStore.graphTopologies(scope)) {
			const sourceNode = nodeMap.get(link.originNodeId);
			const targetNode = nodeMap.get(link.targetNodeId);
			if (!sourceNode || !targetNode) continue;
			links.push({
				sourceNode,
				targetNode,
				sourceSlot: link.originSlot,
				targetSlot: link.targetSlot
			});
		}
		return links;
	}
	getGroups() {
		return this.graph?._groups.map((group) => ({
			x: group.pos[0],
			y: group.pos[1],
			width: group.size[0],
			height: group.size[1],
			color: group.color
		})) ?? [];
	}
	getBounds() {
		return calculateNodeBounds(this.getNodes().map((node) => ({
			pos: [node.x, node.y],
			size: [node.width, node.height]
		}))) ?? {
			minX: 0,
			minY: 0,
			maxX: 100,
			maxY: 100,
			width: 100,
			height: 100
		};
	}
	getNodeCount() {
		return this.graph?._nodes.length ?? 0;
	}
	hasData() {
		return this.getNodeCount() > 0;
	}
};
var BYPASS_COLOR = "#6a246a";
var cachedColors;
function resolveThemeColor(token) {
	const probe = document.createElement("span");
	probe.style.color = `var(--${token})`;
	document.body.append(probe);
	const { color } = getComputedStyle(probe);
	probe.remove();
	return color;
}
function readMinimapColors(lightensNodes, activityOutline) {
	const primary = resolveThemeColor("primary");
	const mutedForeground = resolveThemeColor("muted-foreground");
	return {
		nodeColor: `color-mix(in srgb, ${primary} 60%, transparent)`,
		nodeColorDefault: resolveThemeColor("muted"),
		linkColor: mutedForeground,
		slotColor: mutedForeground,
		groupColor: `color-mix(in srgb, ${primary} 40%, transparent)`,
		groupColorDefault: mutedForeground,
		bypassColor: BYPASS_COLOR,
		errorColor: "#FF0000",
		runningColor: "#00FF00",
		successColor: "#239B23",
		activityOutlineColor: activityOutline,
		lightensNodes
	};
}
function getMinimapColors() {
	const themeStore = useThemeStore();
	const palette = themeStore.activeTheme;
	const colorScheme = themeStore.colorScheme;
	if (cachedColors?.palette !== palette || cachedColors.colorScheme !== colorScheme) cachedColors = {
		palette,
		colorScheme,
		colors: readMinimapColors(Boolean(palette.canvas.nodeLightness), palette.canvas.nodeSelectedTitleColor)
	};
	return cachedColors.colors;
}
/**
* Get node color based on settings and node properties (Single Responsibility)
*/
function getNodeColor(node, settings, colors) {
	if (settings.renderBypass && node.mode === LGraphEventMode.BYPASS) return colors.bypassColor;
	if (settings.nodeColors) {
		if (node.bgcolor) return useThemeStore().toNodeColor(node.bgcolor);
		return colors.nodeColorDefault;
	}
	return colors.nodeColor;
}
function renderGroups(ctx, dataSource, offsetX, offsetY, context, colors) {
	const groups = dataSource.getGroups();
	if (groups.length === 0) return;
	for (const group of groups) {
		const x = (group.x - context.bounds.minX) * context.scale + offsetX;
		const y = (group.y - context.bounds.minY) * context.scale + offsetY;
		const w = group.width * context.scale;
		const h = group.height * context.scale;
		let color = colors.groupColor;
		if (context.settings.nodeColors) {
			color = group.color ?? colors.groupColorDefault;
			if (colors.lightensNodes) color = `color-mix(in srgb, ${color} 50%, transparent)`;
		}
		ctx.fillStyle = color;
		ctx.fillRect(x, y, w, h);
	}
}
function renderNodeDecorations(ctx, nodes, offsetX, offsetY, context, colors) {
	const decorations = new Map((context.decorations ?? []).map((decoration) => [decoration.target.nodeId, decoration]));
	if (decorations.size === 0) return;
	const now = context.now ?? performance.now();
	ctx.fillStyle = colors.nodeColor;
	ctx.strokeStyle = colors.activityOutlineColor;
	ctx.lineWidth = 1;
	for (const node of nodes) {
		const decoration = decorations.get(node.id);
		if (!decoration) continue;
		const elapsed = Math.max(0, now - (decoration.enteredAt ?? now));
		const eased = 1 - (1 - (decoration.enter === "pop" ? Math.min(1, elapsed / 260) : 1)) ** 3;
		const x = (node.x - context.bounds.minX) * context.scale + offsetX;
		const y = (node.y - context.bounds.minY) * context.scale + offsetY;
		const width = Math.max(2, node.width * context.scale * eased);
		const height = Math.max(2, node.height * context.scale * eased);
		const centerX = x + node.width * context.scale / 2;
		const centerY = y + node.height * context.scale / 2;
		ctx.fillRect(centerX - width / 2, centerY - height / 2, width, height);
		ctx.strokeRect(centerX - width / 2, centerY - height / 2, width, height);
	}
}
function renderNodes(ctx, dataSource, offsetX, offsetY, context, colors) {
	const nodes = dataSource.getNodes();
	if (nodes.length === 0) return;
	ctx.save();
	const nodesByColor = /* @__PURE__ */ new Map();
	for (const node of nodes) {
		const x = (node.x - context.bounds.minX) * context.scale + offsetX;
		const y = (node.y - context.bounds.minY) * context.scale + offsetY;
		const w = node.width * context.scale;
		const h = node.height * context.scale;
		const color = getNodeColor(node, context.settings, colors);
		if (!nodesByColor.has(color)) nodesByColor.set(color, []);
		nodesByColor.get(color).push({
			x,
			y,
			w,
			h,
			hasErrors: node.hasErrors,
			executionState: node.executionState
		});
	}
	for (const [color, nodes] of nodesByColor) {
		ctx.fillStyle = color;
		for (const node of nodes) ctx.fillRect(node.x, node.y, node.w, node.h);
	}
	renderNodeDecorations(ctx, nodes, offsetX, offsetY, context, colors);
	ctx.lineWidth = .3;
	for (const nodes of nodesByColor.values()) for (const node of nodes) if (node.hasErrors && context.settings.renderError) {
		ctx.strokeStyle = colors.errorColor;
		ctx.strokeRect(node.x, node.y, node.w, node.h);
	} else if (node.executionState === "running") {
		ctx.strokeStyle = colors.runningColor;
		ctx.strokeRect(node.x, node.y, node.w, node.h);
	} else if (node.executionState === "finished") {
		ctx.strokeStyle = colors.successColor;
		ctx.strokeRect(node.x, node.y, node.w, node.h);
	} else if (node.executionState === "error" && context.settings.renderError) {
		ctx.strokeStyle = colors.errorColor;
		ctx.strokeRect(node.x, node.y, node.w, node.h);
	}
	ctx.restore();
}
function renderConnections(ctx, dataSource, offsetX, offsetY, context, colors) {
	const links = dataSource.getLinks();
	if (links.length === 0) return;
	ctx.strokeStyle = colors.linkColor;
	ctx.lineWidth = .3;
	const slotRadius = Math.max(context.scale, .5);
	const connections = [];
	for (const link of links) {
		const x1 = (link.sourceNode.x - context.bounds.minX) * context.scale + offsetX;
		const y1 = (link.sourceNode.y - context.bounds.minY) * context.scale + offsetY;
		const x2 = (link.targetNode.x - context.bounds.minX) * context.scale + offsetX;
		const y2 = (link.targetNode.y - context.bounds.minY) * context.scale + offsetY;
		const outputX = x1 + link.sourceNode.width * context.scale;
		const outputY = y1 + link.sourceNode.height * context.scale * .2;
		const inputX = x2;
		const inputY = y2 + link.targetNode.height * context.scale * .2;
		ctx.beginPath();
		ctx.moveTo(outputX, outputY);
		ctx.lineTo(inputX, inputY);
		ctx.stroke();
		connections.push({
			x1: outputX,
			y1: outputY,
			x2: inputX,
			y2: inputY
		});
	}
	ctx.fillStyle = colors.slotColor;
	for (const conn of connections) {
		ctx.beginPath();
		ctx.arc(conn.x1, conn.y1, slotRadius, 0, Math.PI * 2);
		ctx.fill();
		ctx.beginPath();
		ctx.arc(conn.x2, conn.y2, slotRadius, 0, Math.PI * 2);
		ctx.fill();
	}
}
function renderMinimapToCanvas(canvas, dataSource, context) {
	const ctx = canvas.getContext("2d");
	if (!ctx) return;
	ctx.clearRect(0, 0, context.width, context.height);
	if (!dataSource.hasData()) return;
	const colors = getMinimapColors();
	const offsetX = (context.width - context.bounds.width * context.scale) / 2;
	const offsetY = (context.height - context.bounds.height * context.scale) / 2;
	if (context.settings.showGroups) renderGroups(ctx, dataSource, offsetX, offsetY, context, colors);
	if (context.settings.showLinks) renderConnections(ctx, dataSource, offsetX, offsetY, context, colors);
	renderNodes(ctx, dataSource, offsetX, offsetY, context, colors);
}
// src/renderer/core/thumbnail/graphThumbnailRenderer.ts
/**
* Render a graph to a thumbnail data URL.
* Used by workflow thumbnail generation.
*/
function createGraphThumbnail(graph) {
	if (!graph || graph._nodes.length === 0) return null;
	const width = 250;
	const height = 200;
	const bounds = calculateNodeBounds(graph._nodes);
	if (!bounds) return null;
	const scale = calculateMinimapScale(bounds, width, height);
	const canvas = document.createElement("canvas");
	canvas.width = width;
	canvas.height = height;
	renderMinimapToCanvas(canvas, new MinimapDataSource(graph), {
		bounds,
		scale,
		settings: {
			nodeColors: true,
			showLinks: false,
			showGroups: true,
			renderBypass: false,
			renderError: false
		},
		width,
		height
	});
	const dataUrl = canvas.toDataURL();
	const ctx = canvas.getContext("2d");
	if (ctx) ctx.clearRect(0, 0, width, height);
	return dataUrl;
}
// src/renderer/core/thumbnail/useWorkflowThumbnail.ts
var workflowThumbnails = ref(/* @__PURE__ */ new Map());
var useWorkflowThumbnail = () => {
	/**
	* Capture a thumbnail of the given graph
	*/
	const createMinimapPreview = (graph) => {
		try {
			const thumbnailDataUrl = createGraphThumbnail(graph);
			return Promise.resolve(thumbnailDataUrl);
		} catch (error) {
			console.error("Failed to capture canvas thumbnail:", error);
			return Promise.resolve(null);
		}
	};
	/**
	* Store a thumbnail of the given graph for a workflow
	*/
	const storeThumbnail = async (workflow, graph) => {
		const thumbnail = await createMinimapPreview(graph);
		if (thumbnail) {
			const existingThumbnail = workflowThumbnails.value.get(workflow.key);
			if (existingThumbnail) URL.revokeObjectURL(existingThumbnail);
			workflowThumbnails.value.set(workflow.key, thumbnail);
		}
	};
	/**
	* Get a thumbnail for a workflow
	*/
	const getThumbnail = (workflowKey) => {
		return workflowThumbnails.value.get(workflowKey);
	};
	/**
	* Clear a thumbnail for a workflow
	*/
	const clearThumbnail = (workflowKey) => {
		const thumbnail = workflowThumbnails.value.get(workflowKey);
		if (thumbnail) URL.revokeObjectURL(thumbnail);
		workflowThumbnails.value.delete(workflowKey);
	};
	/**
	* Clear all thumbnails
	*/
	const clearAllThumbnails = () => {
		for (const thumbnail of workflowThumbnails.value.values()) URL.revokeObjectURL(thumbnail);
		workflowThumbnails.value.clear();
	};
	/**
	* Move a thumbnail from one workflow key to another (useful for workflow renaming)
	*/
	const moveWorkflowThumbnail = (oldKey, newKey) => {
		if (oldKey === newKey) return;
		const thumbnail = workflowThumbnails.value.get(oldKey);
		if (thumbnail) {
			workflowThumbnails.value.set(newKey, thumbnail);
			workflowThumbnails.value.delete(oldKey);
		}
	};
	return {
		createMinimapPreview,
		storeThumbnail,
		getThumbnail,
		clearThumbnail,
		clearAllThumbnails,
		moveWorkflowThumbnail,
		workflowThumbnails
	};
};
var defaultGraph = {
	last_node_id: 71,
	last_link_id: 82,
	nodes: [
		{
			id: 9,
			type: "SaveImage",
			pos: [1279.9999726783708, 319.9999392082668],
			size: [300, 420],
			flags: {},
			order: 9,
			mode: 0,
			inputs: [{
				name: "images",
				type: "IMAGE",
				link: 80
			}],
			outputs: [],
			properties: {
				"Node name for S&R": "SaveImage",
				cnr_id: "comfy-core",
				ver: "0.3.64",
				enableTabs: false,
				tabWidth: 65,
				tabXOffset: 10,
				hasSecondTab: false,
				secondTabText: "Send Back",
				secondTabOffset: 80,
				secondTabWidth: 65
			},
			widgets_values: ["ComfyUI"]
		},
		{
			id: 62,
			type: "CLIPLoader",
			pos: [-239.9999987113997, 420.0000536491848],
			size: [340, 169.3125],
			flags: {},
			order: 0,
			mode: 0,
			inputs: [],
			outputs: [{
				name: "CLIP",
				type: "CLIP",
				links: [79, 81]
			}],
			properties: {
				"Node name for S&R": "CLIPLoader",
				cnr_id: "comfy-core",
				ver: "0.3.73",
				models: [{
					name: "qwen_3_4b.safetensors",
					url: "https://huggingface.co/Comfy-Org/z_image_turbo/resolve/main/split_files/text_encoders/qwen_3_4b.safetensors",
					directory: "text_encoders"
				}],
				enableTabs: false,
				tabWidth: 65,
				tabXOffset: 10,
				hasSecondTab: false,
				secondTabText: "Send Back",
				secondTabOffset: 80,
				secondTabWidth: 65
			},
			widgets_values: [
				"qwen_3_4b.safetensors",
				"lumina2",
				"default"
			]
		},
		{
			id: 63,
			type: "VAELoader",
			pos: [659.9998200904802, 699.9998629143215],
			size: [320, 106.65625],
			flags: {},
			order: 1,
			mode: 0,
			inputs: [],
			outputs: [{
				name: "VAE",
				type: "VAE",
				links: [74]
			}],
			properties: {
				"Node name for S&R": "VAELoader",
				cnr_id: "comfy-core",
				ver: "0.3.73",
				models: [{
					name: "ae.safetensors",
					url: "https://huggingface.co/Comfy-Org/z_image_turbo/resolve/main/split_files/vae/ae.safetensors",
					directory: "vae"
				}],
				enableTabs: false,
				tabWidth: 65,
				tabXOffset: 10,
				hasSecondTab: false,
				secondTabText: "Send Back",
				secondTabOffset: 80,
				secondTabWidth: 65
			},
			widgets_values: ["ae.safetensors"]
		},
		{
			id: 65,
			type: "VAEDecode",
			pos: [1019.9998200904802, 319.9999392082668],
			size: [225, 96],
			flags: {},
			order: 8,
			mode: 0,
			inputs: [{
				name: "samples",
				type: "LATENT",
				link: 73
			}, {
				name: "vae",
				type: "VAE",
				link: 74
			}],
			outputs: [{
				name: "IMAGE",
				type: "IMAGE",
				slot_index: 0,
				links: [80]
			}],
			properties: {
				"Node name for S&R": "VAEDecode",
				cnr_id: "comfy-core",
				ver: "0.3.64",
				enableTabs: false,
				tabWidth: 65,
				tabXOffset: 10,
				hasSecondTab: false,
				secondTabText: "Send Back",
				secondTabOffset: 80,
				secondTabWidth: 65
			},
			widgets_values: []
		},
		{
			id: 66,
			type: "UNETLoader",
			pos: [-239.9999987113997, 110.00000596546897],
			size: [380, 134.65625],
			flags: {},
			order: 2,
			mode: 0,
			inputs: [],
			outputs: [{
				name: "MODEL",
				type: "MODEL",
				links: [72]
			}],
			properties: {
				"Node name for S&R": "UNETLoader",
				cnr_id: "comfy-core",
				ver: "0.3.73",
				models: [{
					name: "z_image_turbo_bf16.safetensors",
					url: "https://huggingface.co/Comfy-Org/z_image_turbo/resolve/main/split_files/diffusion_models/z_image_turbo_bf16.safetensors",
					directory: "diffusion_models"
				}],
				enableTabs: false,
				tabWidth: 65,
				tabXOffset: 10,
				hasSecondTab: false,
				secondTabText: "Send Back",
				secondTabOffset: 80,
				secondTabWidth: 65
			},
			widgets_values: ["z_image_turbo_bf16.safetensors", "default"]
		},
		{
			id: 67,
			type: "CLIPTextEncode",
			pos: [170.00001082534345, 290.0000536491848],
			size: [410, 160],
			flags: {},
			order: 4,
			mode: 0,
			inputs: [{
				name: "clip",
				type: "CLIP",
				link: 79
			}],
			outputs: [{
				name: "CONDITIONING",
				type: "CONDITIONING",
				links: [76]
			}],
			properties: {
				"Node name for S&R": "CLIPTextEncode",
				cnr_id: "comfy-core",
				ver: "0.3.73",
				enableTabs: false,
				tabWidth: 65,
				tabXOffset: 10,
				hasSecondTab: false,
				secondTabText: "Send Back",
				secondTabOffset: 80,
				secondTabWidth: 65
			},
			widgets_values: ["anime RPG game style, cute anime girl with gigantic fennec ears and a big fluffy fox tail with long wavy blonde hair and large blue eyes blonde colored eyelashes wearing a pink sweater a large oversized gold trimmed black winter coat and a long blue maxi skirt and a red scarf, she is sitting beside a campfire in the wilderness at night playing guitar with a milky way galaxy sky"]
		},
		{
			id: 68,
			type: "EmptySD3LatentImage",
			pos: [310.0000489723161, 700.0000155022121],
			size: [260, 168],
			flags: {},
			order: 3,
			mode: 0,
			inputs: [],
			outputs: [{
				name: "LATENT",
				type: "LATENT",
				slot_index: 0,
				links: [78]
			}],
			properties: {
				"Node name for S&R": "EmptySD3LatentImage",
				cnr_id: "comfy-core",
				ver: "0.3.64",
				enableTabs: false,
				tabWidth: 65,
				tabXOffset: 10,
				hasSecondTab: false,
				secondTabText: "Send Back",
				secondTabOffset: 80,
				secondTabWidth: 65
			},
			widgets_values: [
				1024,
				1024,
				1
			]
		},
		{
			id: 69,
			type: "ModelSamplingAuraFlow",
			pos: [220.00001082534345, 110.00000596546897],
			size: [310, 104],
			flags: {},
			order: 6,
			mode: 0,
			inputs: [{
				name: "model",
				type: "MODEL",
				link: 72
			}],
			outputs: [{
				name: "MODEL",
				type: "MODEL",
				slot_index: 0,
				links: [75]
			}],
			properties: {
				"Node name for S&R": "ModelSamplingAuraFlow",
				cnr_id: "comfy-core",
				ver: "0.3.64",
				enableTabs: false,
				tabWidth: 65,
				tabXOffset: 10,
				hasSecondTab: false,
				secondTabText: "Send Back",
				secondTabOffset: 80,
				secondTabWidth: 65
			},
			widgets_values: [3]
		},
		{
			id: 70,
			type: "KSampler",
			pos: [659.9998200904802, 319.9999392082668],
			size: [315, 341.3125],
			flags: {},
			order: 7,
			mode: 0,
			inputs: [
				{
					name: "model",
					type: "MODEL",
					link: 75
				},
				{
					name: "positive",
					type: "CONDITIONING",
					link: 76
				},
				{
					name: "negative",
					type: "CONDITIONING",
					link: 82
				},
				{
					name: "latent_image",
					type: "LATENT",
					link: 78
				}
			],
			outputs: [{
				name: "LATENT",
				type: "LATENT",
				slot_index: 0,
				links: [73]
			}],
			properties: {
				"Node name for S&R": "KSampler",
				cnr_id: "comfy-core",
				ver: "0.3.64",
				enableTabs: false,
				tabWidth: 65,
				tabXOffset: 10,
				hasSecondTab: false,
				secondTabText: "Send Back",
				secondTabOffset: 80,
				secondTabWidth: 65
			},
			widgets_values: [
				42,
				"fixed",
				8,
				1,
				"res_multistep",
				"simple",
				1
			]
		},
		{
			id: 71,
			type: "CLIPTextEncode",
			pos: [170.00001082534345, 520.0000536491848],
			size: [405.46875, 140],
			flags: {},
			order: 5,
			mode: 0,
			inputs: [{
				name: "clip",
				type: "CLIP",
				link: 81
			}],
			outputs: [{
				name: "CONDITIONING",
				type: "CONDITIONING",
				links: [82]
			}],
			properties: {
				"Node name for S&R": "CLIPTextEncode",
				cnr_id: "comfy-core",
				ver: "0.3.73",
				enableTabs: false,
				tabWidth: 65,
				tabXOffset: 10,
				hasSecondTab: false,
				secondTabText: "Send Back",
				secondTabOffset: 80,
				secondTabWidth: 65
			},
			widgets_values: ["low quality, bad anatomy, extra digits, missing digits, extra limbs, missing limbs"]
		}
	],
	links: [
		[
			72,
			66,
			0,
			69,
			0,
			"MODEL"
		],
		[
			73,
			70,
			0,
			65,
			0,
			"LATENT"
		],
		[
			74,
			63,
			0,
			65,
			1,
			"VAE"
		],
		[
			75,
			69,
			0,
			70,
			0,
			"MODEL"
		],
		[
			76,
			67,
			0,
			70,
			1,
			"CONDITIONING"
		],
		[
			78,
			68,
			0,
			70,
			3,
			"LATENT"
		],
		[
			79,
			62,
			0,
			67,
			0,
			"CLIP"
		],
		[
			80,
			65,
			0,
			9,
			0,
			"IMAGE"
		],
		[
			81,
			62,
			0,
			71,
			0,
			"CLIP"
		],
		[
			82,
			71,
			0,
			70,
			2,
			"CONDITIONING"
		]
	],
	groups: [],
	config: {},
	extra: { ds: {
		scale: .9,
		offset: [416, 110]
	} },
	version: .4
};
var defaultGraphJSON = JSON.stringify(defaultGraph);
var blankGraph = {
	last_node_id: 0,
	last_link_id: 0,
	nodes: [],
	links: [],
	groups: [],
	config: {},
	extra: {},
	version: .4
};
window.comfyAPI = window.comfyAPI || {};
window.comfyAPI.defaultGraph = window.comfyAPI.defaultGraph || {};
window.comfyAPI.defaultGraph.defaultGraph = defaultGraph;
window.comfyAPI.defaultGraph.defaultGraphJSON = defaultGraphJSON;
window.comfyAPI.defaultGraph.blankGraph = blankGraph;
// src/platform/workflow/core/services/defaultWorkflowService.ts
var DEFAULT_WORKFLOW_ROUTE = "/default_workflow";
var PREFETCH_TIMEOUT_MS = 1e4;
function usesLegacyDefaultGraph() {
	return false;
}
var remoteDefaultWorkflow = null;
var prefetch = null;
function reportFallback(cause, errorType) {
	reportError(cause, {
		errorType,
		surface: "graph",
		level: "warning"
	});
}
function asTemplate({ id: _documentId, ...workflow }) {
	return workflow;
}
async function readDefaultWorkflow(signal) {
	try {
		const res = await api.fetchApi(DEFAULT_WORKFLOW_ROUTE, { signal });
		if (!res.ok) {
			if (res.status !== 404) reportFallback(/* @__PURE__ */ new Error(`${DEFAULT_WORKFLOW_ROUTE} responded ${res.status}`), "default_workflow_route_unavailable");
			return null;
		}
		const json = await res.json();
		return await validateComfyWorkflow(json, (error) => {
			reportFallback(new Error(error), "default_workflow_invalid");
		});
	} catch (cause) {
		if (!signal.aborted) reportFallback(cause, "default_workflow_fetch_failed");
		return null;
	}
}
async function fetchDefaultWorkflow() {
	const controller = new AbortController();
	let timer;
	const bound = new Promise((resolve) => {
		timer = setTimeout(() => {
			reportFallback(/* @__PURE__ */ new Error(`${DEFAULT_WORKFLOW_ROUTE} did not settle within ${PREFETCH_TIMEOUT_MS}ms`), "default_workflow_timed_out");
			controller.abort();
			resolve(null);
		}, PREFETCH_TIMEOUT_MS);
	});
	try {
		return await Promise.race([readDefaultWorkflow(controller.signal), bound]);
	} finally {
		clearTimeout(timer);
	}
}
/**
* Loads the backend's default workflow, if it serves one. Requests it at most
* once per page load and never rejects: every failure resolves to the bundled
* default.
*/
function initDefaultWorkflow() {
	if (usesLegacyDefaultGraph()) return Promise.resolve();
	prefetch ??= fetchDefaultWorkflow().then((workflow) => {
		remoteDefaultWorkflow = workflow;
	});
	return prefetch;
}
/**
* The backend's default workflow when one loaded, otherwise the bundled graph.
* Always free of a document identity, so each caller mints its own.
*/
function getDefaultWorkflow() {
	return asTemplate(remoteDefaultWorkflow ?? defaultGraph);
}
// src/stores/widgetHistoryStore.ts
var NODE_HISTORY_WIDGET_TYPES = /* @__PURE__ */ new Set([
	"boundingbox",
	"boundingboxes",
	"colors",
	"curve",
	"imagecrop",
	"lightinfo",
	"painter",
	"range",
	"videoedit"
]);
function ownsNodeHistory(widget) {
	return !!widget.type && NODE_HISTORY_WIDGET_TYPES.has(widget.type);
}
function isOnNode(scope, node) {
	if (scope?.rootGraphId !== node.rootGraphId) return false;
	const { graphId, nodeId } = parseWidgetId(scope.widgetId);
	return graphId === node.graphId && String(nodeId) === node.nodeId;
}
var lastHistoryOrder = 0;
function nextHistoryOrder() {
	return ++lastHistoryOrder;
}
var storedByReference = /* @__PURE__ */ new WeakSet();
/** Marks a value that widget history keeps by reference instead of copying. */
function asHistoryReference(value) {
	storedByReference.add(value);
	return value;
}
function snapshot(value) {
	return typeof value === "object" && value !== null && storedByReference.has(value) ? value : cloneDeep(value);
}
function storedStep(value) {
	return {
		value: snapshot(value),
		order: nextHistoryOrder()
	};
}
var EMPTY_HISTORY = {
	past: [],
	future: []
};
function recordStep(history, previous, mergeKey) {
	if (mergeKey !== void 0 && mergeKey === history.mergeKey && history.future.length === 0) {
		const merged = history.past.at(-1);
		return merged ? {
			...history,
			past: [...history.past.slice(0, -1), {
				...merged,
				order: nextHistoryOrder()
			}]
		} : history;
	}
	return {
		...history,
		past: [...history.past, storedStep(previous)].slice(-10),
		future: [],
		mergeKey
	};
}
var useWidgetHistoryStore = defineStore("widgetHistory", () => {
	const workflows = shallowReactive(/* @__PURE__ */ new Map());
	const travelers = /* @__PURE__ */ new Set();
	function historyOf({ rootGraphId, widgetId }) {
		return workflows.get(rootGraphId)?.get(widgetId) ?? EMPTY_HISTORY;
	}
	function nextStep(scope, direction) {
		const { past, future } = historyOf(scope);
		return (direction === "undo" ? past : future).at(-1);
	}
	function save({ rootGraphId, widgetId }, history) {
		const histories = new Map(workflows.get(rootGraphId));
		histories.set(widgetId, history);
		workflows.set(rootGraphId, histories);
	}
	function record(scope, previous, mergeKey) {
		save(scope, recordStep(historyOf(scope), previous, mergeKey));
	}
	function undo(scope, current) {
		const history = historyOf(scope);
		const { past, future } = history;
		const step = past.at(-1);
		if (!step) return void 0;
		save(scope, {
			...history,
			mergeKey: void 0,
			past: past.slice(0, -1),
			future: [...future, storedStep(current)]
		});
		return { value: snapshot(step.value) };
	}
	function redo(scope, current) {
		const history = historyOf(scope);
		const { past, future } = history;
		const step = future.at(-1);
		if (!step) return void 0;
		save(scope, {
			...history,
			mergeKey: void 0,
			past: [...past, storedStep(current)],
			future: future.slice(0, -1)
		});
		return { value: snapshot(step.value) };
	}
	function baselineOf(scope) {
		return historyOf(scope).baseline;
	}
	function setBaseline(scope, value) {
		save(scope, {
			...historyOf(scope),
			baseline: { value: snapshot(value) }
		});
	}
	function peek(scope, direction) {
		const step = nextStep(scope, direction);
		return step ? { value: snapshot(step.value) } : void 0;
	}
	function registerTraveler(traveler) {
		travelers.add(traveler);
		return () => {
			travelers.delete(traveler);
		};
	}
	function latestTraveler(node, direction) {
		return maxBy([...travelers].flatMap((traveler) => {
			const scope = traveler.scope();
			const step = scope && isOnNode(scope, node) && traveler.canTravel(direction) ? nextStep(scope, direction) : void 0;
			return step ? [{
				order: step.order,
				travel: () => traveler.travel(direction)
			}] : [];
		}), ({ order }) => order);
	}
	function canUndo(scope) {
		return historyOf(scope).past.length > 0;
	}
	function canRedo(scope) {
		return historyOf(scope).future.length > 0;
	}
	function retainLive(rootGraphId, liveWidgetIds) {
		const histories = workflows.get(rootGraphId);
		if (!histories) return;
		const kept = new Map([...histories].filter(([widgetId]) => liveWidgetIds.has(widgetId)));
		if (kept.size === histories.size) return;
		if (kept.size) workflows.set(rootGraphId, kept);
		else workflows.delete(rootGraphId);
	}
	function forget({ rootGraphId, widgetId }) {
		const histories = workflows.get(rootGraphId);
		if (!histories?.has(widgetId)) return;
		const kept = new Map(histories);
		kept.delete(widgetId);
		if (kept.size) workflows.set(rootGraphId, kept);
		else workflows.delete(rootGraphId);
	}
	function clearWorkflow(rootGraphId) {
		workflows.delete(rootGraphId);
	}
	function storedSteps() {
		return [...workflows].flatMap(([rootGraphId, histories]) => [...histories].flatMap(([widgetId, { past, future }]) => [...past, ...future].map(({ value }) => ({
			scope: {
				rootGraphId,
				widgetId
			},
			value
		}))));
	}
	function dropStep(scope, value) {
		const history = historyOf(scope);
		save(scope, {
			...history,
			past: history.past.filter((step) => step.value !== value),
			future: history.future.filter((step) => step.value !== value)
		});
	}
	return {
		record,
		undo,
		redo,
		baselineOf,
		setBaseline,
		peek,
		registerTraveler,
		latestTraveler,
		canUndo,
		canRedo,
		retainLive,
		forget,
		clearWorkflow,
		storedSteps,
		dropStep
	};
});
// src/utils/syncUtil.ts
/**
* Sync entities from the API to the entityByPath map.
* @param dir The directory to sync from
* @param entityByPath The map to sync to
* @param createEntity A function to create an entity from a file
* @param updateEntity A function to update an entity from a file
* @param exclude A function to exclude an entity
* @param beforeDelete Called before deleting an entity that no longer exists
* remotely. Return false to keep the entity.
*/
async function syncEntities(dir, entityByPath, createEntity, updateEntity, exclude = () => false, beforeDelete = () => true) {
	const files = (await api.listUserDataFullInfo(dir)).map((file) => ({
		...file,
		path: dir ? `${dir}/${file.path}` : file.path
	}));
	for (const file of files) {
		const existingEntity = entityByPath[file.path];
		if (!existingEntity) entityByPath[file.path] = createEntity(file);
		else if (exclude(existingEntity)) continue;
		else updateEntity(existingEntity, file);
	}
	for (const [path, entity] of Object.entries(entityByPath)) {
		if (exclude(entity)) continue;
		if (!files.some((file) => file.path === path)) {
			if (!beforeDelete(entity, path)) continue;
			delete entityByPath[path];
		}
	}
}
// src/stores/userFileStore.ts
/**
* Normalizes a timestamp value that may be either a number (milliseconds)
* or an ISO 8601 string (from Go's time.Time JSON serialization) into
* a consistent millisecond timestamp.
*/
function normalizeTimestamp(value) {
	if (typeof value === "string") {
		const ms = new Date(value).getTime();
		return Number.isNaN(ms) ? Date.now() : ms;
	}
	return value;
}
/**
* Represents a file in the user's data directory.
*/
var UserFile = class UserFile {
	path;
	lastModified;
	size;
	/**
	* Various path components.
	* Example:
	* - path: 'dir/file.txt'
	* - directory: 'dir'
	* - fullFilename: 'file.txt'
	* - filename: 'file'
	* - suffix: 'txt'
	*/
	directory;
	fullFilename;
	filename;
	suffix;
	isLoading = false;
	content = null;
	originalContent = null;
	constructor(path, lastModified, size) {
		this.path = path;
		this.lastModified = lastModified;
		this.size = size;
		const details = getPathDetails(path);
		this.directory = details.directory;
		this.fullFilename = details.fullFilename;
		this.filename = details.filename;
		this.suffix = details.suffix;
	}
	updatePath(newPath) {
		const details = getPathDetails(newPath);
		this.path = newPath;
		this.directory = details.directory;
		this.fullFilename = details.fullFilename;
		this.filename = details.filename;
		this.suffix = details.suffix;
	}
	static createTemporary(path) {
		return new UserFile(path, Date.now(), -1);
	}
	get isTemporary() {
		return this.size === -1;
	}
	get isPersisted() {
		return !this.isTemporary;
	}
	get key() {
		return this.path;
	}
	get isLoaded() {
		return this.content !== null;
	}
	get isModified() {
		return this.content !== this.originalContent;
	}
	/**
	* Loads the file content from the remote storage.
	*/
	async load({ force = false } = {}) {
		if (this.isTemporary || !force && this.isLoaded) return this;
		this.isLoading = true;
		const resp = await api.getUserData(this.path);
		if (resp.status !== 200) throw new Error(`Failed to load file: ${resp.status} ${resp.statusText}`);
		this.content = await resp.text();
		this.originalContent = this.content;
		this.isLoading = false;
		return this;
	}
	/**
	* Unloads the file content from memory
	*/
	unload() {
		this.content = null;
		this.originalContent = null;
		this.isLoading = false;
	}
	async saveAs(newPath) {
		const tempFile = this.isTemporary ? this : UserFile.createTemporary(newPath);
		tempFile.content = this.content;
		await tempFile.save();
		return tempFile;
	}
	/**
	* Saves the file to the remote storage.
	* @param force Whether to force the save even if the file is not modified.
	*/
	async save({ force = false, overwrite = this.isPersisted } = {}) {
		if (this.isPersisted && !this.isModified && !force) return this;
		const updatedFile = await (await api.storeUserData(this.path, this.content, {
			overwrite,
			throwOnError: true,
			full_info: true,
			reportConflict: false
		})).json();
		if (typeof updatedFile === "object") {
			this.lastModified = normalizeTimestamp(updatedFile.modified);
			this.size = updatedFile.size;
		}
		this.originalContent = this.content;
		return this;
	}
	async delete() {
		if (this.isTemporary) return;
		const resp = await api.deleteUserData(this.path);
		if (resp.status !== 204) throw new Error(`Failed to delete file '${this.path}': ${resp.status} ${resp.statusText}`);
	}
	async rename(newPath) {
		if (this.isTemporary) {
			this.updatePath(newPath);
			return this;
		}
		const resp = await api.moveUserData(this.path, newPath);
		if (resp.status !== 200) throw new Error(`Failed to rename file '${this.path}': ${resp.status} ${resp.statusText}`);
		this.updatePath(newPath);
		const updatedFile = await resp.json();
		if (typeof updatedFile === "object") {
			this.lastModified = normalizeTimestamp(updatedFile.modified);
			this.size = updatedFile.size;
		}
		return this;
	}
};
defineStore("userFile", () => {
	const userFilesByPath = ref({});
	const userFiles = computed(() => Object.values(userFilesByPath.value));
	const modifiedFiles = computed(() => userFiles.value.filter((file) => file.isModified));
	const loadedFiles = computed(() => userFiles.value.filter((file) => file.isLoaded));
	const fileTree = computed(() => buildTree(userFiles.value, (userFile) => userFile.path.split("/")));
	/**
	* Syncs the files in the given directory with the API.
	* @param dir The directory to sync.
	*/
	const syncFiles = async (dir = "") => {
		await syncEntities(dir, userFilesByPath.value, (file) => new UserFile(file.path, file.modified, file.size), (existingFile, file) => {
			existingFile.lastModified = file.modified;
			existingFile.size = file.size;
			existingFile.unload();
		});
	};
	return {
		userFiles,
		modifiedFiles,
		loadedFiles,
		fileTree,
		syncFiles
	};
});
// src/platform/workflow/core/canvasTrackerOwnership.ts
var ownership = { status: "unbound" };
function bindCanvasTracker(tracker) {
	ownership = {
		status: "bound",
		tracker
	};
}
function invalidateCanvasTracker() {
	ownership = { status: "invalidated" };
}
function isCanvasOwner(tracker) {
	return ownership.status === "bound" && ownership.tracker === tracker;
}
function canCaptureCanvas(tracker) {
	return ownership.status === "unbound" || ownership.status === "bound" && ownership.tracker === tracker;
}
function isCanvasCaptureBlocked() {
	return ownership.status === "invalidated";
}
function resetCanvasTrackerForTest() {
	ownership = { status: "unbound" };
}
// src/platform/workflow/management/stores/comfyWorkflow.ts
var ownedGraph = Symbol("ownedGraph");
var pendingLoads = /* @__PURE__ */ new WeakMap();
function clearReleasedGraph(graph) {
	if (!graph) return;
	try {
		withGraphIntentSourceForRootGraph("load", graph, () => graph.clear());
	} catch (error) {
		reportError(error, {
			surface: "graph",
			errorType: "failure_disposing_workflow_graph"
		});
	}
}
var registeredRuntime = null;
function registerWorkflowRuntime(runtime) {
	registeredRuntime = runtime;
}
function workflowRuntime() {
	assert(registeredRuntime, "Workflow runtime not registered; create workflows through the workflow store");
	return registeredRuntime;
}
function classifyWorkflowContent(content) {
	if (content == null) return "unavailable";
	if (content.trim().length === 0) return "empty";
	let parsed;
	try {
		parsed = JSON.parse(content);
	} catch {
		return "unparseable";
	}
	if (parsed === null) return "null";
	if (typeof parsed === "object" && !Array.isArray(parsed)) return "object";
	return "other";
}
var reportedAnomalies = /* @__PURE__ */ new Set();
/**
* Reports a workflow whose in-memory state was not what the caller assumed
* (for example an active workflow with no change tracker). Each call site
* recovers locally; this only makes the occurrence visible so the real trigger
* can be found.
*
* `message` must be a static description: reporters forward it to telemetry
* and group on it. Diagnostic values go in the context, which carries only
* booleans and enum-like strings and never workflow names, paths or content.
* Reports are deduplicated per call site and workflow.
*
* @param method Stable name of the call site, e.g. `ComfyWorkflow.save`.
* @param workflow The workflow involved, when there is one.
* @param extra Further booleans/enums, e.g. `{ isActive: true }`.
*/
function reportWorkflowStateAnomaly(message, method, workflow, extra = {}) {
	const key = `${method}:${workflow?.path ?? ""}`;
	if (reportedAnomalies.has(key)) return;
	reportedAnomalies.add(key);
	assert(false, message, {
		method,
		...workflow && {
			isLoaded: workflow.isLoaded,
			hasChangeTracker: workflow.changeTracker != null,
			hasInitialState: workflow.initialState != null,
			hasActiveState: workflow.activeState != null,
			isPersisted: workflow.isPersisted,
			isTemporary: workflow.isTemporary,
			originalContentKind: classifyWorkflowContent(workflow.originalContent)
		},
		...extra
	});
}
/**
* The saved draft to overlay on a freshly loaded workflow, if there is a usable
* one. A stale or unparseable draft is removed.
*/
function readUsableDraft(runtime, workflow) {
	const draft = runtime.getDraft(workflow.path);
	if (!draft) return null;
	if (draft.updatedAt < workflow.lastModified) {
		runtime.removeDraft(workflow.path);
		return null;
	}
	try {
		return {
			state: JSON.parse(draft.data),
			content: draft.data
		};
	} catch (err) {
		console.warn("Failed to parse workflow draft, clearing it", err);
		runtime.removeDraft(workflow.path);
		return null;
	}
}
function withTabId(draft, tab) {
	const value = draft;
	return typeof value === "object" && value !== null && !Array.isArray(value) && !isValidUuid(draft.id) && isValidUuid(tab.id) ? {
		...draft,
		id: tab.id
	} : draft;
}
function draftMatchesSavedFile(runtime, saved, draft) {
	return Array.isArray(saved.nodes) && Array.isArray(draft.nodes) && runtime.graphEqual(saved, draft);
}
/**
* Stored workflow content is empty, not valid JSON, or not a JSON object, so it
* can never open. The message is static; the path is on `workflowPath`.
*/
var UnreadableWorkflowError = class extends Error {
	reason;
	workflowPath;
	name = "UnreadableWorkflowError";
	constructor(reason, workflowPath) {
		super(UNREADABLE_WORKFLOW_MESSAGES[reason]);
		this.reason = reason;
		this.workflowPath = workflowPath;
	}
};
var UNREADABLE_WORKFLOW_MESSAGES = {
	empty: "Workflow content is missing or empty",
	unparseable: "Workflow content is not valid JSON",
	"not-object": "Workflow content is not a JSON object"
};
function parseStoredWorkflow(workflow) {
	const content = workflow.originalContent;
	const parsed = content?.trim() ? parseContent(content, workflow) : void 0;
	if (typeof parsed === "object" && parsed !== null && !Array.isArray(parsed)) return parsed;
	throw unreadable(parsed === void 0 ? "empty" : "not-object", workflow);
}
function parseContent(content, workflow) {
	try {
		return JSON.parse(content);
	} catch {
		throw unreadable("unparseable", workflow);
	}
}
function unreadable(reason, workflow) {
	const error = new UnreadableWorkflowError(reason, workflow.path);
	reportUnreadableContent(error, workflow);
	return error;
}
function reportUnreadableContent(error, workflow) {
	try {
		reportWorkflowStateAnomaly(error.message, "ComfyWorkflow.load", workflow);
	} catch (devAssertion) {
		console.warn("Unreadable stored workflow", devAssertion);
	}
}
/**
* The serialized state to persist. An unloaded workflow has no state, and
* `JSON.stringify(null)` would overwrite the stored file with `null`.
*/
function requireActiveStateForSave(workflow, method) {
	const state = workflow.activeState;
	if (state) return state;
	reportWorkflowStateAnomaly("Workflow saved without an active state", method, workflow);
	throw new Error("Cannot save a workflow before it is loaded");
}
var ComfyWorkflow = class ComfyWorkflow extends UserFile {
	[ownedGraph] = null;
	static basePath = "workflows/";
	tintCanvasBg;
	/** Unique, stable identity for this workflow instance in the current session. */
	instanceId = generateUUID();
	/**
	* The change tracker for the workflow. Non-reactive raw object.
	*/
	changeTracker = null;
	get graph() {
		return this[ownedGraph];
	}
	/**
	* Whether the workflow has been modified comparing to the initial state.
	*/
	_isModified = false;
	/**
	* Warnings deferred from load time, shown when the workflow is first focused.
	*/
	pendingWarnings = null;
	/**
	* Initial app mode derived from the serialized workflow (extra.linearMode).
	* - `undefined`: not yet resolved (first load hasn't happened)
	* - `null`: resolved, but no mode was set (never builder-saved)
	* - `AppMode`: resolved to a specific mode
	*/
	initialMode = void 0;
	/**
	* Current app mode set by the user during the session.
	* Takes precedence over initialMode when present.
	*/
	activeMode = null;
	shareId;
	legacyId;
	saveNamePrompt = {
		title: "workflowService.saveWorkflow",
		message: "workflowService.enterFilenamePrompt"
	};
	/**
	* @param options The path, modified, and size of the workflow.
	* Note: path is the full path, including the 'workflows/' prefix.
	*/
	constructor(options) {
		super(options.path, options.modified, options.size);
	}
	get key() {
		return this.path.substring(ComfyWorkflow.basePath.length);
	}
	get activeState() {
		return this.changeTracker?.activeState ?? null;
	}
	get initialState() {
		return this.changeTracker?.initialState ?? null;
	}
	get isLoaded() {
		return this.changeTracker !== null;
	}
	get isModified() {
		return this._isModified;
	}
	set isModified(value) {
		this._isModified = value;
	}
	/**
	* Load the workflow content from remote storage. Directly returns the loaded
	* workflow if the content is already loaded.
	*
	* @param force Whether to force loading the content even if it is already loaded.
	* @returns this
	*/
	load({ force = false } = {}) {
		const key = toRaw(this);
		const pending = force ? void 0 : pendingLoads.get(key);
		if (pending) return pending;
		const loading = (async () => {
			if (!force && this.isLoaded && this.changeTracker) return this;
			const runtime = workflowRuntime();
			const draft = !force && runtime.isDraftPersistenceEnabled() ? readUsableDraft(runtime, this) : null;
			await super.load({ force });
			const initialState = parseStoredWorkflow(this);
			const previousTracker = this.changeTracker;
			this.changeTracker = markRaw(runtime.createChangeTracker(this, initialState));
			if (previousTracker && isCanvasOwner(previousTracker)) bindCanvasTracker(this.changeTracker);
			if (draft?.state && draft.content) {
				const state = withTabId(draft.state, initialState);
				const draftId = draft.state.id;
				if (state !== draft.state && typeof draftId === "string") this.legacyId ??= getLegacyWorkflowId(draftId);
				this.changeTracker.activeState = state;
				this.content = state === draft.state ? draft.content : JSON.stringify(state);
				this._isModified = !draftMatchesSavedFile(runtime, initialState, state);
				runtime.markDraftUsed(this.path);
			}
			return this;
		})();
		if (force) return loading;
		const shared = loading.finally(() => {
			if (pendingLoads.get(key) === shared) pendingLoads.delete(key);
		});
		pendingLoads.set(key, shared);
		return shared;
	}
	/** Take ownership of `graph`, disposing any previously owned instance. */
	adoptGraph(graph) {
		if (this[ownedGraph] === graph) return;
		const previous = this[ownedGraph];
		this[ownedGraph] = markRaw(graph);
		clearReleasedGraph(previous);
	}
	/** Dispose the owned graph instance and its per-root store state. */
	releaseGraph() {
		const graph = this[ownedGraph];
		this[ownedGraph] = null;
		clearReleasedGraph(graph);
	}
	unload() {
		pendingLoads.delete(toRaw(this));
		const rootGraphId = this.changeTracker?.activeState.id;
		if (rootGraphId) workflowRuntime().forgetNodeHistories(rootGraphId);
		try {
			this.releaseGraph();
		} finally {
			this.changeTracker = null;
			this.activeMode = null;
			super.unload();
		}
	}
	async save({ overwrite } = {}) {
		const tracker = this.changeTracker;
		const content = JSON.stringify(requireActiveStateForSave(this, "ComfyWorkflow.save"));
		const savedState = JSON.parse(content);
		const runtime = workflowRuntime();
		const draftScope = runtime.getDraftScope();
		this.content = content;
		const savedFile = await super.save({
			force: true,
			overwrite
		});
		if (!tracker || this.changeTracker !== tracker) return savedFile;
		if (isCanvasOwner(tracker)) tracker.captureCanvasState();
		tracker.initialState = savedState;
		this.isModified = !runtime.graphEqual(savedState, tracker.activeState);
		if (draftScope === runtime.getDraftScope()) {
			if (!this.isModified) runtime.removeDraft(this.path);
			else if (runtime.isDraftPersistenceEnabled()) runtime.saveDraft(this, tracker.activeState);
		}
		return savedFile;
	}
	/**
	* Save the workflow as a new file.
	* @param path The path to save the workflow to. Note: with 'workflows/' prefix.
	* @returns this
	*/
	async saveAs(path) {
		this.content = JSON.stringify(requireActiveStateForSave(this, "ComfyWorkflow.saveAs"));
		const result = await super.saveAs(path);
		workflowRuntime().removeDraft(path);
		return result;
	}
	async promptSave() {
		return workflowRuntime().promptSave(this);
	}
};
// src/platform/workflow/management/stores/workflowBookmarkStore.ts
var BOOKMARK_INDEX_FILE = "workflows/.index.json";
function emptyBookmarkIndex() {
	return {
		ok: true,
		index: {},
		favorites: []
	};
}
function bookmarkReadFailed(cause) {
	reportError(cause, {
		errorType: "failure_loading_workflow_bookmarks",
		surface: "platform"
	});
	return { ok: false };
}
async function readBookmarkIndex() {
	let index;
	try {
		const resp = await api.getUserData(BOOKMARK_INDEX_FILE);
		if (resp.status === 404) return emptyBookmarkIndex();
		if (resp.status !== 200) return bookmarkReadFailed(/* @__PURE__ */ new Error(`Bookmark index read failed: ${resp.status}`));
		index = await resp.json();
	} catch (cause) {
		return bookmarkReadFailed(cause);
	}
	if (!isPlainObject(index)) return emptyBookmarkIndex();
	const { favorites } = index;
	return {
		ok: true,
		index,
		favorites: Array.isArray(favorites) ? favorites.filter((path) => typeof path === "string") : []
	};
}
async function writeBookmarkIndex(index, favorites) {
	try {
		return (await api.storeUserData(BOOKMARK_INDEX_FILE, {
			...index,
			favorites
		}, {
			overwrite: true,
			stringify: true,
			throwOnError: false
		})).status === 200;
	} catch (cause) {
		reportError(cause, {
			errorType: "failure_saving_workflow_bookmarks",
			surface: "platform"
		});
		return false;
	}
}
var useWorkflowBookmarkStore = defineStore("workflowBookmark", () => {
	const confirmedBookmarks = ref(/* @__PURE__ */ new Set());
	const pending = ref(/* @__PURE__ */ new Map());
	let changeCount = 0;
	let queue = Promise.resolve();
	const isBookmarked = (path) => pending.value.get(path)?.value ?? confirmedBookmarks.value.has(path);
	function enqueue(task) {
		const run = queue.then(task);
		queue = run.catch(() => void 0);
		return run;
	}
	function loadBookmarks() {
		return enqueue(async () => {
			const read = await readBookmarkIndex();
			if (read.ok) confirmedBookmarks.value = new Set(read.favorites);
		});
	}
	async function saveBookmarkChange(optimisticValues, edit) {
		const id = ++changeCount;
		for (const [path, value] of optimisticValues) pending.value.set(path, {
			value,
			change: id
		});
		const saved = await enqueue(async () => {
			const read = await readBookmarkIndex();
			if (!read.ok) return false;
			const next = new Set(read.favorites);
			edit(next);
			const ok = next.size === read.favorites.length && read.favorites.every((path) => next.has(path)) || await writeBookmarkIndex(read.index, Array.from(next));
			confirmedBookmarks.value = ok ? next : new Set(read.favorites);
			return ok;
		});
		for (const path of optimisticValues.keys()) if (pending.value.get(path)?.change === id) pending.value.delete(path);
		return saved;
	}
	const setBookmarked = (path, value) => saveBookmarkChange(/* @__PURE__ */ new Map([[path, value]]), (favorites) => {
		if (value) favorites.add(path);
		else favorites.delete(path);
	});
	const moveBookmark = (oldPath, newPath) => saveBookmarkChange(isBookmarked(oldPath) ? /* @__PURE__ */ new Map([[oldPath, false], [newPath, true]]) : /* @__PURE__ */ new Map(), (favorites) => {
		if (favorites.delete(oldPath)) favorites.add(newPath);
	});
	const toggleBookmarked = async (path) => {
		const saved = await setBookmarked(path, !isBookmarked(path));
		if (!saved) useToast().error(t("g.error"), { description: t("sideToolbar.workflowTab.bookmarkSaveFailed") });
		return saved;
	};
	return {
		isBookmarked,
		loadBookmarks,
		moveBookmark,
		setBookmarked,
		toggleBookmarked
	};
});
// src/platform/workflow/management/stores/workflowStore.ts
var useWorkflowStore = defineStore("workflow", () => {
	let changeTrackerClass;
	function provideChangeTracker(tracker) {
		changeTrackerClass = tracker;
	}
	function providedChangeTracker() {
		assert(changeTrackerClass, "No change tracker provided; call provideChangeTracker before loading workflows");
		return changeTrackerClass;
	}
	registerWorkflowRuntime({
		createChangeTracker: (workflow, initialState) => new (providedChangeTracker())(workflow, initialState),
		graphEqual: (a, b) => providedChangeTracker().graphEqual(a, b),
		getDraftScope: () => useWorkflowDraftStoreV2().getScope(),
		getDraft: (path) => useWorkflowDraftStoreV2().getDraft(path),
		saveDraft(workflow, state) {
			try {
				if (useWorkflowDraftStoreV2().saveDraft(workflow.path, JSON.stringify(state), {
					name: workflow.key,
					isTemporary: workflow.isTemporary
				}, { minUpdatedAt: workflow.lastModified })) return;
			} catch (error) {
				reportError(error, {
					surface: "graph",
					errorType: "error_persisting_workflow_draft"
				});
			}
			showDraftSaveFailedToast();
		},
		removeDraft: (path) => useWorkflowDraftStoreV2().removeDraft(path),
		markDraftUsed: (path) => useWorkflowDraftStoreV2().markDraftUsed(path),
		isDraftPersistenceEnabled: () => useSettingStore().get("Comfy.Workflow.Persist"),
		forgetNodeHistories: (rootGraphId) => useWidgetHistoryStore().clearWorkflow(rootGraphId),
		async promptSave(workflow) {
			try {
				return await useDialogService().prompt({
					title: t(workflow.saveNamePrompt.title),
					message: t(workflow.saveNamePrompt.message),
					defaultValue: workflow.filename
				});
			} catch (error) {
				reportError(error, {
					surface: "graph",
					errorType: "error_loading_dialog_service_prompt_save"
				});
				return null;
			}
		}
	});
	/**
	* History of tab activations. Most recent at the end.
	* Tracks the order in which tabs were activated to support "go to previous" behavior.
	* Lazily cleaned on access.
	*/
	const tabActivationHistory = ref([]);
	const MAX_HISTORY_SIZE = 32;
	/**
	* Detach the workflow from the store. lightweight helper function.
	* @param workflow The workflow to detach.
	* @returns The index of the workflow in the openWorkflowPaths array, or -1 if the workflow was not open.
	*/
	const detachWorkflow = (workflow) => {
		delete workflowLookup.value[workflow.path];
		const index = openWorkflowPaths.value.indexOf(workflow.path);
		if (index !== -1) openWorkflowPaths.value = openWorkflowPaths.value.filter((path) => path !== workflow.path);
		return index;
	};
	/**
	* Attach the workflow to the store. lightweight helper function.
	* @param workflow The workflow to attach.
	* @param openIndex The index to open the workflow at.
	*/
	const attachWorkflow = (workflow, openIndex = -1) => {
		workflowLookup.value[workflow.path] = workflow;
		if (openIndex !== -1) openWorkflowPaths.value.splice(openIndex, 0, workflow.path);
	};
	/**
	* The active workflow currently being edited.
	*/
	const activeWorkflow = ref(null);
	const isActive = (workflow) => activeWorkflow.value?.path === workflow.path;
	/**
	* All workflows.
	*/
	const workflowLookup = ref({});
	const workflows = computed(() => Object.values(workflowLookup.value));
	const getWorkflowByPath = (path) => workflowLookup.value[path] ?? null;
	/**
	* The paths of the open workflows. It is setup as a ref to allow user
	* to reorder the workflows opened.
	*/
	const openWorkflowPaths = ref([]);
	const openWorkflowPathSet = computed(() => new Set(openWorkflowPaths.value));
	const openWorkflows = computed(() => openWorkflowPaths.value.map(getWorkflowByPath).filter((workflow) => workflow !== null));
	const reorderWorkflows = (from, to) => {
		const paths = openWorkflows.value.map((workflow) => workflow.path);
		const [movedTab] = paths.splice(from, 1);
		paths.splice(to, 0, movedTab);
		openWorkflowPaths.value = paths;
	};
	const isOpen = (workflow) => openWorkflowPathSet.value.has(workflow.path);
	/**
	* Add paths to the list of open workflow paths without loading the files
	* or changing the active workflow.
	*
	* @param paths - The workflows to open, specified as:
	*   - `left`: Workflows to be added to the left.
	*   - `right`: Workflows to be added to the right.
	*
	* Invalid paths (non-strings or paths not found in `workflowLookup.value`)
	* will be ignored. Duplicate paths are automatically removed.
	*/
	const openWorkflowsInBackground = (paths) => {
		const { left = [], right = [] } = paths;
		if (!left.length && !right.length) return;
		const isValidPath = (path) => typeof path === "string" && path in workflowLookup.value;
		openWorkflowPaths.value = union(left, openWorkflowPaths.value, right).filter(isValidPath);
	};
	/**
	* Set the workflow as the active workflow.
	* @param workflow The workflow to open.
	*/
	const openWorkflow = async (workflow) => {
		if (isActive(workflow)) {
			if (toRaw(activeWorkflow.value) === toRaw(workflow) && workflow.isLoaded) return workflow;
			if (!workflow.isLoaded) reportWorkflowStateAnomaly("openWorkflow called on an active workflow that is not loaded", "workflowStore.openWorkflow", workflow, { isActive: true });
		}
		const addedTab = !openWorkflowPaths.value.includes(workflow.path);
		if (addedTab) openWorkflowPaths.value.push(workflow.path);
		const graphState = useApp().rootGraphOrUndefined?.state;
		const loadedWorkflow = await workflow.load().catch((error) => {
			if (addedTab) openWorkflowPaths.value = openWorkflowPaths.value.filter((path) => path !== workflow.path);
			throw error;
		});
		if (graphState !== useApp().rootGraphOrUndefined?.state) throw new DOMException("Workflow load was replaced", "AbortError");
		activeWorkflow.value = loadedWorkflow;
		useApp().canvas.bg_tint = loadedWorkflow.tintCanvasBg;
		const historyIndex = tabActivationHistory.value.indexOf(workflow.path);
		if (historyIndex !== -1) tabActivationHistory.value.splice(historyIndex, 1);
		tabActivationHistory.value.push(workflow.path);
		if (tabActivationHistory.value.length > MAX_HISTORY_SIZE) tabActivationHistory.value.shift();
		return loadedWorkflow;
	};
	const getUnconflictedPath = (basePath) => {
		const { directory, filename, suffix } = getPathDetails(basePath);
		let counter = 2;
		let newPath = basePath;
		while (Object.hasOwn(workflowLookup.value, newPath)) {
			newPath = `${directory}/${filename} (${counter}).${suffix}`;
			counter++;
		}
		return newPath;
	};
	const saveAs = (existingWorkflow, path) => {
		existingWorkflow.changeTracker?.prepareForSave();
		const id = generateUUID();
		const state = JSON.parse(JSON.stringify(existingWorkflow.activeState));
		state.id = id;
		const workflow = new existingWorkflow.constructor({
			path,
			modified: Date.now(),
			size: -1
		});
		workflow.initialMode = existingWorkflow.initialMode;
		workflow.originalContent = workflow.content = JSON.stringify(state);
		workflowLookup.value[workflow.path] = workflow;
		return workflow;
	};
	/**
	* Helper to create a new temporary workflow
	*/
	const createNewWorkflow = (path, workflowData) => {
		const workflow = new ComfyWorkflow({
			path,
			modified: Date.now(),
			size: -1
		});
		workflow.legacyId = getLegacyWorkflowId(workflowData?.id);
		const initialWorkflowData = ensureWorkflowId(workflowData ?? getDefaultWorkflow());
		workflow.originalContent = workflow.content = JSON.stringify(initialWorkflowData);
		workflowLookup.value[workflow.path] = workflow;
		return workflow;
	};
	/**
	* Create a temporary workflow, attempting to reuse an existing workflow if conditions match
	*/
	const createTemporary = (path, workflowData) => {
		const fullPath = getUnconflictedPath(ComfyWorkflow.basePath + (path ?? "Unsaved Workflow.json"));
		if (path && workflowData) {
			const existingWorkflow = workflows.value.find((w) => w.fullFilename === path);
			if (existingWorkflow?.changeTracker && !existingWorkflow.directory.startsWith(ComfyWorkflow.basePath.slice(0, -1)) && areWorkflowIdsEquivalent(existingWorkflow.activeState?.id, workflowData.id, existingWorkflow.legacyId)) {
				existingWorkflow.legacyId ??= getLegacyWorkflowId(workflowData.id);
				existingWorkflow.changeTracker.reset(ensureWorkflowId(workflowData, existingWorkflow.activeState?.id));
				return existingWorkflow;
			}
		}
		return createNewWorkflow(fullPath, workflowData);
	};
	/**
	* Create a new temporary workflow without attempting to reuse existing workflows
	*/
	const createNewTemporary = (path, workflowData) => {
		const fullPath = getUnconflictedPath(ComfyWorkflow.basePath + (path ?? "Unsaved Workflow.json"));
		return createNewWorkflow(fullPath, workflowData);
	};
	function forgetNodeHistories(workflow) {
		const rootGraphId = workflow.activeState?.id;
		if (rootGraphId) useWidgetHistoryStore().clearWorkflow(rootGraphId);
	}
	const closeWorkflow = async (workflow) => {
		openWorkflowPaths.value = openWorkflowPaths.value.filter((path) => path !== workflow.path);
		useWorkflowDraftStoreV2().removeDraft(workflow.path);
		if (workflow.isTemporary) {
			forgetNodeHistories(workflow);
			clearThumbnail(workflow.key);
			delete workflowLookup.value[workflow.path];
			workflow.releaseGraph();
		} else {
			workflow.isModified = false;
			workflow.unload();
		}
	};
	/**
	* Get the workflow at the given index shift from the active workflow.
	* @param shift The shift to the next workflow. Positive for next, negative for previous.
	* @returns The next workflow or null if the shift is out of bounds.
	*/
	const openedWorkflowIndexShift = (shift) => {
		const index = openWorkflows.value.findIndex((workflow) => workflow.path === activeWorkflow.value?.path);
		if (index !== -1) {
			const length = openWorkflows.value.length;
			const nextIndex = (index + shift + length) % length;
			return openWorkflows.value[nextIndex];
		}
		return null;
	};
	/**
	* Get the most recently active workflow from history (excluding current).
	* Lazily cleans invalid paths from history.
	* @returns The most recent valid workflow or null if none found.
	*/
	const getMostRecentWorkflow = () => {
		const currentPath = activeWorkflow.value?.path;
		const validPaths = [];
		for (let i = tabActivationHistory.value.length - 1; i >= 0; i--) {
			const path = tabActivationHistory.value[i];
			if (path === currentPath) continue;
			if (openWorkflowPathSet.value.has(path)) {
				validPaths.unshift(path);
				const workflow = getWorkflowByPath(path);
				tabActivationHistory.value = validPaths;
				return workflow;
			}
		}
		tabActivationHistory.value = [];
		return null;
	};
	const persistedWorkflows = computed(() => Array.from(workflows.value).filter((workflow) => workflow.isPersisted && !workflow.path.startsWith("subgraphs/")));
	const { isReady: isSyncReady, isLoading: isSyncLoading, execute: executeSyncWorkflows } = useAsyncState(async (dir = "") => {
		await syncEntities(dir ? "workflows/" + dir : "workflows", workflowLookup.value, (file) => new ComfyWorkflow({
			path: file.path,
			modified: file.modified,
			size: file.size
		}), (existingWorkflow, file) => {
			const isActiveWorkflow = activeWorkflow.value?.path === existingWorkflow.path;
			if (!isActiveWorkflow && existingWorkflow.isModified) return;
			const nextLastModified = Math.max(existingWorkflow.lastModified, file.modified);
			const isMetadataUnchanged = nextLastModified === existingWorkflow.lastModified && file.size === existingWorkflow.size;
			if (!isMetadataUnchanged) {
				existingWorkflow.lastModified = nextLastModified;
				existingWorkflow.size = file.size;
			}
			if (isActiveWorkflow) return;
			if (isMetadataUnchanged) return;
			existingWorkflow.unload();
		}, (workflow) => workflow.isTemporary, (workflow, path) => {
			if (isActive(workflow)) return false;
			openWorkflowPaths.value = openWorkflowPaths.value.filter((openPath) => openPath !== path);
			workflow.unload();
			return true;
		});
	}, void 0, {
		immediate: false,
		onError: (error) => {
			if (error instanceof UnauthorizedError) return;
			reportError(error, {
				surface: "graph",
				errorType: "error_listing_workflows"
			});
		}
	});
	async function syncWorkflows(dir = "") {
		return executeSyncWorkflows(0, dir);
	}
	async function loadWorkflows() {
		if (isSyncReady.value) return;
		if (isSyncLoading.value) {
			await until(isSyncLoading).toBe(false);
			return;
		}
		await syncWorkflows();
	}
	const bookmarkStore = useWorkflowBookmarkStore();
	const bookmarkedWorkflows = computed(() => workflows.value.filter((workflow) => bookmarkStore.isBookmarked(workflow.path)));
	const modifiedWorkflows = computed(() => workflows.value.filter((workflow) => workflow.isModified));
	/** A filesystem operation is currently in progress (e.g. save, rename, delete) */
	const isBusy = ref(false);
	const workflowRenamed = createEventHook();
	const userActivation = createEventHook();
	function reportActivationError(error) {
		return reportError(error, {
			surface: "graph",
			errorType: "user_activation_listener_failure",
			level: "warning"
		});
	}
	const { moveWorkflowThumbnail, clearThumbnail } = useWorkflowThumbnail();
	const pendingRenames = /* @__PURE__ */ new Map();
	const renameWorkflow = async (workflow, newPath) => {
		for (;;) {
			const occupant = getWorkflowByPath(newPath);
			if (!occupant || toRaw(occupant) === toRaw(workflow)) break;
			if (occupant.path === newPath) return false;
			const holderRename = pendingRenames.get(toRaw(occupant));
			if (!holderRename) break;
			await holderRename.catch(() => false);
		}
		const key = toRaw(workflow);
		const rename = applyRename(workflow, newPath);
		pendingRenames.set(key, rename);
		try {
			return await rename;
		} finally {
			if (pendingRenames.get(key) === rename) pendingRenames.delete(key);
		}
	};
	const applyRename = async (workflow, newPath) => {
		isBusy.value = true;
		try {
			const oldPath = workflow.path;
			const oldKey = workflow.key;
			const draftStore = useWorkflowDraftStoreV2();
			await workflow.rename(newPath);
			workflowRenamed.trigger(workflow);
			if (toRaw(workflowLookup.value[oldPath]) === toRaw(workflow)) delete workflowLookup.value[oldPath];
			workflowLookup.value[workflow.path] = workflow;
			const openIndex = openWorkflowPaths.value.indexOf(oldPath);
			if (openIndex !== -1) openWorkflowPaths.value.splice(openIndex, 1, workflow.path);
			draftStore.moveDraft(oldPath, newPath, workflow.key);
			const newKey = workflow.key;
			moveWorkflowThumbnail(oldKey, newKey);
			return await bookmarkStore.moveBookmark(oldPath, newPath) ? true : "bookmarks-not-updated";
		} finally {
			isBusy.value = false;
		}
	};
	const deleteWorkflow = async (workflow) => {
		isBusy.value = true;
		try {
			await workflow.delete();
			useWorkflowDraftStoreV2().removeDraft(workflow.path);
			const unbookmarked = await bookmarkStore.setBookmarked(workflow.path, false);
			clearThumbnail(workflow.key);
			detachWorkflow(workflow);
			return unbookmarked;
		} finally {
			isBusy.value = false;
		}
	};
	/**
	* Save a workflow, loading it first unless it is active.
	* @param workflow The workflow to save.
	*/
	const saveWorkflow = async (workflow, options = {}) => {
		isBusy.value = true;
		try {
			if (!workflow.isLoaded && !isActive(workflow)) await workflow.load();
			await workflow.save(options);
			const openIndex = detachWorkflow(workflow);
			attachWorkflow(workflow, openIndex);
		} finally {
			isBusy.value = false;
		}
	};
	const tabsRestored = ref(false);
	const markTabsRestored = () => {
		tabsRestored.value = true;
	};
	/** @see WorkflowStore.isSubgraphActive */
	const isSubgraphActive = ref(false);
	/** @see WorkflowStore.activeSubgraph */
	const activeSubgraph = shallowRef();
	/** @see WorkflowStore.updateActiveGraph */
	const updateActiveGraph = () => {
		const canvas = useApp().canvasOrUndefined;
		if (!canvas) return;
		const subgraph = canvas.subgraph;
		activeSubgraph.value = subgraph ? markRaw(subgraph) : void 0;
		isSubgraphActive.value = isSubgraph(subgraph);
	};
	const subgraphNodeIdToSubgraph = (id, graph) => {
		const parsedNodeId = parseNodeId(id);
		if (!parsedNodeId) return;
		const node = graph.getNodeById(parsedNodeId);
		if (node?.isSubgraphNode()) return node.subgraph;
	};
	const getSubgraphsFromInstanceIds = (currentGraph, subgraphNodeIds) => {
		const currentPart = subgraphNodeIds.at(0);
		const remainingParts = subgraphNodeIds.slice(1);
		if (currentPart === void 0) return [];
		const subgraph = subgraphNodeIdToSubgraph(currentPart, currentGraph);
		if (subgraph === void 0) return;
		const childSubgraphs = getSubgraphsFromInstanceIds(subgraph, remainingParts);
		return childSubgraphs ? [subgraph, ...childSubgraphs] : void 0;
	};
	const executionIdToCurrentId = (id) => {
		const subgraph = activeSubgraph.value;
		if (!id.includes(":")) return !subgraph ? id : void 0;
		else if (!subgraph) return;
		const executionPath = parseNodeExecutionId(id)?.map(String);
		if (!executionPath) return;
		const nodeId = executionPath.at(-1);
		if (nodeId === void 0) return;
		if (getSubgraphsFromInstanceIds(useApp().rootGraph, executionPath.slice(0, -1))?.at(-1) === subgraph) return nodeId;
	};
	watch(activeWorkflow, updateActiveGraph);
	/**
	* Convert a node ID to a NodeLocatorId
	* @param nodeId The local node ID
	* @param subgraph The subgraph containing the node (defaults to active subgraph)
	* @returns The NodeLocatorId
	*/
	const nodeIdToNodeLocatorId = (nodeId, subgraph) => {
		const targetSubgraph = subgraph ?? activeSubgraph.value;
		if (!targetSubgraph) return createNodeLocatorId(null, nodeId);
		return createNodeLocatorId(targetSubgraph.id, nodeId);
	};
	/**
	* Convert a node to a NodeLocatorId
	* Does not assume the node resides in  the active graph
	* @param The actual node instance
	* @returns The NodeLocatorId (for root graph nodes, returns the node ID as-is)
	*/
	const nodeToNodeLocatorId = (node) => {
		if (isSubgraph(node.graph)) return createNodeLocatorId(node.graph.id, node.id);
		return createNodeLocatorId(null, node.id);
	};
	/**
	* Extract the node ID from a NodeLocatorId
	* @param locatorId The NodeLocatorId
	* @returns The local node ID
	*/
	const nodeLocatorIdToNodeId = (locatorId) => parseNodeLocatorId(locatorId)?.localNodeId ?? null;
	/**
	* Convert a NodeLocatorId to an execution ID for a specific context
	* @param locatorId The NodeLocatorId
	* @param targetSubgraph The subgraph context (defaults to active subgraph)
	* @returns The execution ID or null if the node is not accessible from the target context
	*/
	const nodeLocatorIdToNodeExecutionId = (locatorId, targetSubgraph) => {
		const parsed = parseNodeLocatorId(locatorId);
		if (!parsed) return null;
		const { subgraphUuid, localNodeId } = parsed;
		if (!subgraphUuid) return createLeafNodeExecutionId(localNodeId);
		const findSubgraphPath = (graph, targetUuid, path = []) => {
			if (isSubgraph(graph) && graph.id === targetUuid) return path;
			for (const node of graph._nodes) if (node.isSubgraphNode()) {
				const result = findSubgraphPath(node.subgraph, targetUuid, [...path, node.id]);
				if (result) return result;
			}
			return null;
		};
		const path = findSubgraphPath(useApp().rootGraph, subgraphUuid);
		if (!path) return null;
		if (targetSubgraph && !path.some((_, idx) => {
			return getSubgraphsFromInstanceIds(useApp().rootGraph, path.slice(0, idx + 1).map((id) => String(id)))?.at(-1) === targetSubgraph;
		})) return null;
		return tryNormalizeNodeExecutionId([...path, localNodeId].join(":"));
	};
	return {
		provideChangeTracker,
		activeWorkflow,
		attachWorkflow,
		isActive,
		openWorkflows,
		openedWorkflowIndexShift,
		getMostRecentWorkflow,
		openWorkflow,
		openWorkflowsInBackground,
		isOpen,
		isBusy,
		closeWorkflow,
		createTemporary,
		createNewTemporary,
		renameWorkflow,
		onWorkflowRenamed: workflowRenamed.on,
		onUserActivation: (listener) => userActivation.on(async (workflow) => {
			try {
				await listener(workflow);
			} catch (error) {
				reportActivationError(error);
			}
		}),
		reportUserActivation: (workflow) => void userActivation.trigger(workflow),
		deleteWorkflow,
		saveAs,
		saveWorkflow,
		reorderWorkflows,
		workflows,
		bookmarkedWorkflows,
		persistedWorkflows,
		modifiedWorkflows,
		getWorkflowByPath,
		syncWorkflows,
		isSyncLoading,
		loadWorkflows,
		tabsRestored: computed(() => tabsRestored.value),
		markTabsRestored,
		isSubgraphActive,
		activeSubgraph,
		updateActiveGraph,
		executionIdToCurrentId,
		nodeIdToNodeLocatorId,
		nodeToNodeLocatorId,
		nodeLocatorIdToNodeId,
		nodeLocatorIdToNodeExecutionId
	};
});
export { union as A, enforceMinimumBounds as C, ensureWorkflowId as D, areWorkflowIdsEquivalent as E, maxBy as F, map as M, flatten as N, getLegacyWorkflowId as O, range as P, calculateMinimapScale as S, useWorkflowDraftStoreV2 as T, blankGraph as _, reportWorkflowStateAnomaly as a, MinimapDataSource as b, invalidateCanvasTracker as c, resetCanvasTrackerForTest as d, asHistoryReference as f, initDefaultWorkflow as g, getDefaultWorkflow as h, UnreadableWorkflowError as i, flatMapDepth as j, showDraftSaveFailedToast as k, isCanvasCaptureBlocked as l, useWidgetHistoryStore as m, useWorkflowBookmarkStore as n, bindCanvasTracker as o, ownsNodeHistory as p, ComfyWorkflow as r, canCaptureCanvas as s, useWorkflowStore as t, isCanvasOwner as u, useWorkflowThumbnail as v, createPositionBounds as w, getMinimapExecutionStates as x, renderMinimapToCanvas as y };
