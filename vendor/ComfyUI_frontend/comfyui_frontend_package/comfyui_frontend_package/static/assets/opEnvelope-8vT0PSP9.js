import { r as __name } from "./rolldown-runtime-BRpiWFbD.js";
import { zt as createUuidv4 } from "./litegraph-CwPlehmj.js";
import { t as useSettingStore } from "./settingStore-BaLbTeox.js";
import { u as sanitizeDevEventDetail } from "./dialogService-BYfPDCyq.js";
import { Bt as shallowRef, Gt as triggerRef } from "./vendor-vue-core-xxWoVcO6.js";
import { t as safeLocalStorage } from "./safeStorage-BBAnGJwN.js";
import { a as YMap, n as Doc, r as YArray, t as AbstractType } from "./vendor-yjs-Bh2hYDwU.js";
import { t as useFeatureFlags } from "./useFeatureFlags-C-Rah0yy.js";
// src/workbench/extensions/agent/crdt/crdtLogLevel.ts
var CRDT_LOG_LEVELS = [
	"warn",
	"info",
	"debug",
	"trace"
];
// src/workbench/extensions/agent/crdt/crdtLog.ts
var { flags } = useFeatureFlags();
function startCrdtLog() {
	const settingStore = useSettingStore();
	const refreshLevel = () => {
		try {
			const level = safeLocalStorage.getItem("Comfy.Agent.CrdtDebug.level");
			const selected = CRDT_LOG_LEVELS.find((candidate) => candidate === level);
			if (selected) settingStore.settingValues["Comfy.Agent.CrdtDebug.Level"] = selected;
		} catch {
			return;
		}
	};
	refreshLevel();
	const onStorage = (event) => {
		if (event.key === null || event.key === "Comfy.Agent.CrdtDebug.level") refreshLevel();
	};
	window.addEventListener("storage", onStorage);
	return () => window.removeEventListener("storage", onStorage);
}
var SCOPE_STYLE = {
	wire: "color:#7dd3fc",
	doc: "color:#a5b4fc"
};
var CONSOLE_METHOD = {
	warn: "warn",
	info: "info",
	debug: "debug",
	trace: "debug"
};
function crdtLog(entry) {
	if (!flags.agentCrdtDebugEnabled) return;
	const { scope, level, kind, message, detail } = entry;
	recordDevEvent(kind, detail ?? null, {
		scope,
		level
	});
	const threshold = useSettingStore().get("Comfy.Agent.CrdtDebug.Level");
	if (CRDT_LOG_LEVELS.indexOf(level) > CRDT_LOG_LEVELS.indexOf(threshold)) return;
	const args = [
		`%c[crdt:${scope}]%c ${kind} — ${message}`,
		SCOPE_STYLE[scope],
		""
	];
	if (detail !== void 0) args.push(sanitizeDevEventDetail(detail));
	console[CONSOLE_METHOD[level]](...args);
}
function scopedCrdtLog(scope) {
	const at = (level) => (kind, message, detail) => crdtLog({
		scope,
		level,
		kind,
		message,
		detail
	});
	return {
		warn: at("warn"),
		info: at("info"),
		debug: at("debug"),
		trace: at("trace")
	};
}
var wireLog = scopedCrdtLog("wire");
var DEV_EVENT_KINDS = [
	"ws_out",
	"doc_subscribed",
	"doc_update",
	"doc_ops_result",
	"doc_ops_result_dropped",
	"human_ops_settled",
	"mint_divergence",
	"host_rejected",
	"doc_reset",
	"doc_nodes_changed",
	"schema_error",
	"reconnected",
	"subscribe_retry",
	"subscribe_ack_timeout",
	"subscribe_ack_reconnect",
	"subscribe_refused_permanent",
	"subscribe_credential_reconnect",
	"doc_reseed_sent",
	"doc_reseed_result",
	"stale_probe",
	"catchup_probe",
	"rebind",
	"doc_gap",
	"doc_stale",
	"frame_send_failed",
	"agent_node_adapters_materialized",
	"local_widget_write_held",
	"agent_write_overwritten"
];
var CAPACITY = 500;
var nextSeq = 1;
var buffer;
var devEvents = shallowRef([]);
function recordDevEvent(kind, detail, options = {}) {
	if (!flags.agentCrdtDebugEnabled) return;
	const events = buffer ?? (buffer = []);
	events.push({
		seq: nextSeq++,
		at: Date.now(),
		kind,
		scope: options.scope ?? "doc",
		level: options.level ?? "info",
		detail: sanitizeDevEventDetail(detail)
	});
	if (events.length > CAPACITY) events.splice(0, events.length - CAPACITY);
	if (devEvents.value !== events) devEvents.value = events;
	else triggerRef(devEvents);
}
function clearDevEvents() {
	if (!buffer) return;
	buffer.length = 0;
	triggerRef(devEvents);
}
function stringifyDevEvents(events) {
	return JSON.stringify(events, devEventReplacer(), 2);
}
function devEventReplacer() {
	const ancestors = [];
	return function(_key, value) {
		while (ancestors.length > 0 && ancestors.at(-1) !== this) ancestors.pop();
		if (ArrayBuffer.isView(value)) return `${value.constructor.name}(${value.byteLength})`;
		if (Object.prototype.toString.call(value) === "[object ArrayBuffer]") return `ArrayBuffer(${value.byteLength})`;
		if (typeof value === "bigint") return value.toString();
		if (typeof value === "object" && value !== null) {
			if (ancestors.includes(value)) return "[Circular]";
			ancestors.push(value);
		}
		return value;
	};
}
// node_modules/.pnpm/@comfyorg+comfy-multi-player@0.3.14/node_modules/@comfyorg/comfy-multi-player/dist/types.js
/** Internal per-node lifetime key. It never projects into workflow JSON. */
var NODE_INCARNATION_KEY = "__incarnation";
/** The implemented op kinds. `apply` rejects anything else loudly. */
var FROZEN_OPS = [
	"add_node",
	"connect",
	"disconnect",
	"set_widget",
	"set_node_field",
	"delete_node",
	"clear",
	"define_subgraph",
	"insert_workflow"
];
/** Defined by the vocabulary but deferred (§1.6): rejected until un-deferred by amendment. */
var DEFERRED_OPS = ["reset_doc"];
/**
* Kinds accepted inside a multi-op batch by comfy-cli's `apply_specs` — the
* **spec-authoring** surface (`comfy workflow apply` / `foreach`), which takes
* edit *specs* and MINTS ops. `clear` and `reset_doc` rewrite the whole
* document, so a spec batch containing either is rejected whole, before
* anything is minted, with its own code (`workflow_clear_not_batchable` /
* `workflow_reset_doc_not_batchable`) — vocabulary §1, §1.5, §1.6.
*
* **This list is deliberately NOT a gate on `applyOps`.** `applyOps` ports
* `apply_op` — the *replay* surface — whose batch protocol is vocabulary §4
* abort-remainder with no kind restriction; `apply_op` replays `clear` in any
* position. Gating dispatch on this list would diverge from `apply_op` (KA-3
* one-implementation parity) and would reject `fixtures/golden-vectors/
* conformance.json`'s `edit-heavy` case, which carries a `clear` at index 36
* of a 61-op stream that ADR-PORTABILITY-0001 requires every conforming
* runner to apply "in file order with no failures or skips".
*
* Exported for a HOST that fronts the applier with its own submission surface:
* that admission layer is the `apply_specs` analogue and is where the rule
* belongs. `test/batch-policy.test.ts` pins the list, the README table, and
* the deliberate non-enforcement together.
*/
var BATCHABLE_OPS = [
	"add_node",
	"connect",
	"disconnect",
	"set_widget",
	"set_node_field",
	"delete_node",
	"define_subgraph"
];
/**
* The node fields a `set_node_field` may write, as a CLOSED set.
*
* Everything outside it either has an op of its own (`widgets_values` is
* `set_widget`'s, `inputs`/`outputs` belong to `connect`/`disconnect`) or is
* node identity (`id`, `type`) that only `add_node` and `delete_node` may
* move. `flags` as a whole is excluded too: a whole-object write would
* reintroduce the clobber this op exists to avoid, so each flag is its own
* register.
*/
var WRITABLE_NODE_FIELDS = [
	"title",
	"mode",
	"flags.collapsed",
	"flags.pinned"
];
/**
* A rejected op (unknown/deferred kind, malformed payload, unknown widget,
* missing slot, …). `applyOps` converts this into an `ApplyOutcome` whose
* `outcome` is `"rejected"` and whose `reason` carries this error's code and
* message. Rejection is loud but never a throw at the batch surface.
*/
var OpRejectedError = class extends Error {
	name = "OpRejectedError";
	code;
	constructor(code, message) {
		super(message);
		this.code = code;
	}
};
/** A doc whose schema_version this package cannot read or migrate (schema §10 — fail-closed). */
var SchemaVersionError = class extends Error {
	name = "SchemaVersionError";
};
// node_modules/.pnpm/@comfyorg+comfy-multi-player@0.3.14/node_modules/@comfyorg/comfy-multi-player/dist/event-schema.js
/**
* Agent broadcast event contract shared by Go producers and TypeScript consumers.
*
* Keep this dependency-free: cmp must remain portable with `yjs` as its only
* runtime dependency (KA-3 / FC-3). `AGENT_EVENT_JSON_SCHEMA` is suitable for
* JSON Schema draft-07 validators; the TypeScript union below is the consumer
* compile-time surface.
*/
var string = { type: "string" };
var integer = { type: "integer" };
function envelope(type, required, properties) {
	return {
		type: "object",
		additionalProperties: false,
		required: ["type", "data"],
		properties: {
			type: { const: type },
			data: {
				type: "object",
				additionalProperties: false,
				required,
				properties
			}
		}
	};
}
var defs = {
	draft_patch: envelope("draft_patch", [
		"workflow_id",
		"content",
		"version",
		"base_version",
		"thread_id",
		"message_id"
	], {
		workflow_id: string,
		content: { type: "object" },
		version: integer,
		base_version: integer,
		thread_id: string,
		message_id: string
	}),
	draft_version: envelope("draft_version", ["workflow_id", "version"], {
		workflow_id: string,
		version: integer
	}),
	agent_message_delta: envelope("agent_message_delta", [
		"thread_id",
		"message_id",
		"delta"
	], {
		thread_id: string,
		message_id: string,
		delta: string
	}),
	agent_tool_call: envelope("agent_tool_call", [
		"thread_id",
		"message_id",
		"tool_call_id",
		"tool_name",
		"status"
	], {
		thread_id: string,
		message_id: string,
		tool_call_id: string,
		tool_name: string,
		status: { enum: [
			"running",
			"success",
			"error"
		] },
		duration_ms: integer,
		error_code: string
	}),
	agent_message_done: envelope("agent_message_done", [
		"thread_id",
		"message_id",
		"usage"
	], {
		thread_id: string,
		message_id: string,
		usage: {
			type: "object",
			additionalProperties: false,
			required: ["input", "output"],
			properties: {
				input: integer,
				output: integer
			}
		}
	}),
	agent_ask: envelope("agent_ask", [
		"thread_id",
		"message_id",
		"ask_id",
		"prompt",
		"options",
		"min_selections",
		"max_selections",
		"allow_other"
	], {
		thread_id: string,
		message_id: string,
		ask_id: string,
		prompt: string,
		options: {
			type: "array",
			items: {
				type: "object",
				additionalProperties: false,
				required: ["id", "label"],
				properties: {
					id: string,
					label: string,
					description: string
				}
			}
		},
		min_selections: integer,
		max_selections: integer,
		allow_other: { type: "boolean" }
	}),
	agent_ask_resolved: envelope("agent_ask_resolved", [
		"thread_id",
		"message_id",
		"ask_id",
		"status",
		"selected"
	], {
		thread_id: string,
		message_id: string,
		ask_id: string,
		status: { enum: [
			"answered",
			"cancelled",
			"expired"
		] },
		selected: {
			type: ["array", "null"],
			items: string
		}
	}),
	agent_active_tab: envelope("agent_active_tab", [
		"workflow_id",
		"thread_id",
		"message_id"
	], {
		workflow_id: string,
		name: string,
		thread_id: string,
		message_id: string
	}),
	agent_asset: envelope("agent_asset", [
		"hash",
		"thread_id",
		"message_id"
	], {
		hash: string,
		asset_id: string,
		media_type: string,
		name: string,
		thread_id: string,
		message_id: string
	})
};
Object.keys(defs).map((name) => ({ $ref: `#/definitions/${name}` }));
// node_modules/.pnpm/@comfyorg+comfy-multi-player@0.3.14/node_modules/@comfyorg/comfy-multi-player/dist/exhaustive.js
/**
* Compile-time exhaustiveness guards (issue #21).
*
* Every site that switches on a closed vocabulary — the op kinds of {@link
* import("./types.js").Op} and the widget-storage strategies of schema §1.2 —
* ends in a `default:` arm that passes the narrowed value to one of these
* helpers. Once every member has its own `case`, TypeScript narrows the value
* to `never` and the call type-checks; the moment a member is added to the
* union and not handled here, the argument is no longer `never` and `tsc`
* fails AT THAT SITE.
*
* The parameter type is `never` on purpose and is never widened to `any` or
* `unknown`: a helper that accepts `unknown` compiles forever and enforces
* nothing, which is the vacuous version of this whole idea.
*
* Two helpers, because the two failure modes differ:
*
* - {@link assertNever} — the site cannot continue. Throws. Use where an
*   unhandled member has no meaningful behaviour (applying an op the applier
*   has no handler for).
* - {@link checkExhaustive} — compile-time only, no runtime effect. Use where
*   the site already has a deliberate, documented tolerant fallback for values
*   that arrive over the wire from another implementation, and changing that
*   fallback to a throw would be a behavioural change rather than a
*   type-safety one. The compile-time force is identical; only the runtime
*   contract differs.
*/
/**
* Fail compilation if `value` is not `never`, and throw if this is somehow
* reached at runtime (an unknown member arriving from an untyped caller or a
* peer implementation).
*/
function assertNever(value, context) {
	throw new Error(`${context}: unhandled variant ${JSON.stringify(value)}`);
}
// node_modules/.pnpm/@comfyorg+comfy-multi-player@0.3.14/node_modules/@comfyorg/comfy-multi-player/dist/stamps.js
/**
* Stamp machinery — mirrors comfy_cli/workflow_ops.py `_stamp_key` /
* `_lww_gate` / `_write_target` with the cross-language pins of
* op-vocabulary-v1.md §8.1/§8.2 (code-point string order, op_id tiebreak).
*/
/**
* Unicode CODE POINT comparison (vocabulary §8.1: Python `str <` semantics).
*
* JS `<` compares UTF-16 code units, which diverges from code-point order
* above the Basic Multilingual Plane (surrogates sort below U+E000..U+FFFF).
* Actors and op_ids are contractually ASCII — where the two orders agree —
* but this comparator is code-point-exact regardless, so a non-conforming
* actor string cannot silently produce a different winner than Python.
* No locale, no case folding, no normalization; a strict prefix sorts before
* its extension.
*/
function codePointCompare(a, b) {
	let i = 0;
	let j = 0;
	while (i < a.length && j < b.length) {
		const ca = a.codePointAt(i);
		const cb = b.codePointAt(j);
		if (ca !== cb) return ca < cb ? -1 : 1;
		i += ca > 65535 ? 2 : 1;
		j += cb > 65535 ? 2 : 1;
	}
	const ra = a.length - i;
	const rb = b.length - j;
	if (ra === rb) return 0;
	return ra < rb ? -1 : 1;
}
function validStampCounter(counter) {
	if (!Number.isSafeInteger(counter) || counter < 0) throw new RangeError("Stamp counter must be a non-negative safe integer");
	return counter;
}
/**
* Total-order comparison of two stamp keys `[base_version, actor, op_id]`:
* element-wise, first difference decides — numeric on `base_version`,
* code-point order on `actor` and `op_id` (vocabulary §3 / §8.1). Two keys
* compare equal only if they are the same op. Counters outside the valid
* non-negative-safe-integer domain are rejected rather than compared.
*/
function compareStampKeys(a, b) {
	const aCounter = validStampCounter(a[0]);
	const bCounter = validStampCounter(b[0]);
	if (aCounter !== bCounter) return aCounter < bCounter ? -1 : 1;
	const byActor = codePointCompare(a[1], b[1]);
	if (byActor !== 0) return byActor;
	return codePointCompare(a[2], b[2]);
}
/**
* The LWW comparison key for an op — comfy-cli `_stamp_key` verbatim:
* `op.stamp` when present (and non-empty), else `[base_version, actor]`,
* always extended with the unique `op_id` tiebreak.
*/
function stampKey(op) {
	const stamp = Array.isArray(op.stamp) && op.stamp.length === 2 ? op.stamp : [op.base_version ?? 0, op.actor ?? ""];
	return [
		validStampCounter(Number(stamp[0] ?? 0)),
		String(stamp[1] ?? ""),
		op.op_id
	];
}
/**
* The conflict/write target of an op — comfy-cli `_write_target` (schema §3
* table). Gated and committed through `__stamps`: the `set_widget` rows, the
* connect-embedded inputcount bump (§8.4), and — since op-vocabulary-v1.md
* amendment v1.2 — a concrete `connect`'s `("input", to_node, to_slot)`. The
* `add_node`/`delete_node` rows define conflict identity for
* `detect_conflict`-style consumers and reserve the key shapes.
*
* NODE IDS ARE NORMALIZED WITH `String()` (amendment v1.2). `NodeId` is
* `string | number` by contract — historical workflows carry string ids and
* subgraph addresses are strings like `"57:3"` — while the doc resolves every
* node through `String(node_id)`. Building the target key from the raw value
* gave `7` and `"7"` two different registers for one node, so the LWW gate
* never compared them and the pair converged by arrival order (adversarial
* finding, PR #6725). Interior writes already normalized (`path.map(String)`);
* every case now matches them.
*
* Takes {@link WireOp}, not {@link Op}: hosts feed this straight off the wire
* for conflict identity and watermark bookkeeping, so a deferred `reset_doc`
* must keep resolving to its documented `["reset_doc"]` target rather than
* failing to type-check (issue #17). Output is byte-for-byte what it was.
*/
function writeTarget(op) {
	const incarnation = "node_incarnation" in op && op.node_incarnation !== void 0 ? op.node_incarnation : "0";
	switch (op.op) {
		case "set_widget":
			if (op.path && op.path.length > 0) return occurrenceTarget([
				"widget",
				op.path.map(String),
				incarnation,
				op.inner_widget
			], op.widget_occurrence);
			return occurrenceTarget([
				"widget",
				String(op.node_id),
				incarnation,
				op.widget
			], op.widget_occurrence);
		case "add_node": return nodeTarget(op.node_id, op.path);
		case "delete_node": return nodeTarget(op.node_id, op.path);
		case "set_node_field": return [
			"node_field",
			String(op.node_id),
			incarnation,
			op.field
		];
		case "connect":
			if (op.grow != null) {
				if (op.grow.promoted === true) return [
					"input",
					String(op.to_node),
					"grow",
					String(op.grow.name)
				];
				return [
					"input",
					String(op.to_node),
					"grow",
					String(op.grow.name).split(".", 1)[0]
				];
			}
			if (op.path && op.path.length > 0) return [
				"input",
				op.path.map(String),
				String(op.to_node),
				op.to_slot
			];
			return [
				"input",
				String(op.to_node),
				op.to_slot
			];
		case "disconnect": return [
			"input",
			String(op.to_node),
			op.to_slot
		];
		case "insert_workflow": return ["insert_workflow", op.op_id];
		case "clear":
		case "reset_doc": return [op.op];
		case "define_subgraph": return ["definition", op.subgraph_id];
		default: return [op.op];
	}
}
function occurrenceTarget(target, occurrence) {
	return (occurrence ?? 0) === 0 ? target : [...target, occurrence];
}
function nodeTarget(nodeId, path) {
	return path && path.length > 0 ? [
		"node",
		path.map(String),
		String(nodeId)
	] : ["node", String(nodeId)];
}
/** Target key for the inputcount widget write embedded in a grow connect. */
function widgetTargetKey(nodeId, incarnation, widget) {
	return JSON.stringify([
		"widget",
		String(nodeId),
		incarnation,
		widget
	]);
}
/** The `__stamps` map key for an op's write target (stable JSON serialization). */
function stampTargetKey(op) {
	return JSON.stringify(writeTarget(op));
}
// node_modules/.pnpm/@comfyorg+comfy-multi-player@0.3.14/node_modules/@comfyorg/comfy-multi-player/dist/limits.js
/**
* Issue #14 — the payload budget for untrusted ops.
*
* `applyOps` accepts ops from an untrusted producer (the agent), and before
* this gate the cost of PROCESSING an op was unbounded even when the op was
* ultimately rejected. Amendment A8 already bounds depth while canonicalizing
* the whole envelope; this companion budget bounds breadth and total size in
* that same pre-idempotency canonicalization path, before any clone or write.
*
* The budget is deliberately approximate — it mirrors the SHAPE of yjs's
* `writeAny` cost (strings by length, binary by byteLength, containers by
* entry count and key length) without promising encoded-byte accuracy. The
* constants are orders of magnitude above any workflow op comfy-cli mints
* (a `set_widget` is tens of units; a full `add_node` payload is hundreds),
* so a refusal is always an attack or a bug, never a working producer.
*
* What this gate deliberately does NOT own:
*
*  - reference cycles. A back-edge is skipped here; A8's canonicalizer owns
*    the refusal and preserves its `payload_too_deep` rejection code.
*  - storability. A `Date`, a function, a boxed primitive each cost a few
*    units here and are then refused (or accepted) by the storability gates,
*    which own that boundary.
*
* This budget covers inert decoded wire data and trusted in-process values.
* Every visited value adds at least 1 unit, so repeated shared references
* (billion-laughs) consume the budget too. The bound assumes enumeration,
* iteration, and property access terminate: a caller-created getter, Proxy,
* or custom iterator can execute arbitrary code before the next budget check.
* This function is not an execution sandbox. Hosts must decode untrusted
* wire bytes before calling the package; copying an arbitrary JavaScript
* object here cannot guarantee trap-free traversal. Bound wire bytes before
* JSON.parse without a reviver; parsing/allocation costs belong to the host.
* structuredClone reads getters and JSON.stringify can invoke toJSON, so
* neither sanitizes an arbitrary caller-controlled object without executing it.
*/
/** Ops per `applyOps` batch. Checked before ANY op is processed (#14). */
var MAX_OPS_PER_BATCH = 1024;
/** Entries in any single array (length) or object (own enumerable keys). */
var MAX_COLLECTION_ENTRIES = 4096;
/**
* Total approximate cost units per op: string chars + binary bytes + 8 per
* numeric/leaf + 4 per container + key lengths + 1 per visited value.
* 262144 (256 Ki units) is roughly a 256 KiB op — orders of magnitude above
* any minted op, and small enough that a hostile batch of 1024 maximal ops
* is still bounded work.
*/
var MAX_OP_COST = 262144;
/**
* BE-17528 — the exclusive upper bound on an overflow slot's index
* (`_extra_<n>`, BE-9176), and therefore on the length of the
* `widgets_values` array a projection will allocate.
*
* Unlike every other bound in this file, this one guards a value that arrives
* in the caller's DOCUMENT rather than in an op, so `opBoundsRefusal` never
* sees it. `widgetsToPositional` allocates through the highest index a stored
* widget name encodes, and that index was attacker-chosen and unbounded: a
* 216-byte Yjs snapshot carrying one widget named `_extra_1000000` projected a
* 1,000,001-element array, needing no privileged write (measured; the doc-host
* review that found it reproduced the same shape end to end through `/project`
* at roughly 400-550 bytes).
*
* ABSOLUTE, not relative to the node's `widget_order`, and that is the load-
* bearing property rather than a simplification. A dynamic-combo order expands
* and contracts with the node's own selector value, so a bound of the form
* `order.length + N` MOVES when an ordinary `set_widget` changes the selection.
* Measured on the first version of this guard: a node minted with
* `_extra_4097` under a two-name expanded order projected fine, and one applied
* selector write shrank the order to one name, dropped the bound to 4097, and
* left the document permanently unprojectable — exactly the mint-then-refuse
* failure this bound exists to avoid, now caused by the bound itself. An
* absolute cap cannot be moved by any document write, so mint and projection
* agree for the life of the document.
*
* Equal to {@link MAX_COLLECTION_ENTRIES} ON PURPOSE: an op payload's
* `widgets_values` array is already capped at that many entries, so the widest
* overrun any op can carry names `_extra_<MAX_COLLECTION_ENTRIES - 1>` and
* stays inside the cap. It is the tightest absolute value that cannot refuse an
* overrun this package would itself mint from an op.
*
* The one case it does refuse is a class whose `widget_order` is itself longer
* than this cap. Such a class has no reachable overflow region: its
* `widgets_values` already exceeds the op-payload array cap, so no op can write
* it, and no `_extra_<n>` name below the cap can sit past the end of its order.
*
* A HOST may choose a stricter bound of its own (`cloud`'s doc-host uses 1024
* in `catalogpins.ts`, measured against the current order) — this is the
* package-level floor under every caller, not a replacement for it.
*/
var MAX_OVERFLOW_WIDGETS = MAX_COLLECTION_ENTRIES;
/** Charge one value and queue its children in the original traversal order. */
function queuePayloadChildren(value, depth, onPath, stack, cost) {
	if (typeof value === "string") return { cost: cost + value.length };
	if (typeof value !== "object" || value === null) return { cost: cost + 8 };
	if (onPath.has(value)) return { cost };
	if (ArrayBuffer.isView(value)) return { cost: cost + value.byteLength };
	if (value instanceof ArrayBuffer) return { cost: cost + value.byteLength };
	if (Array.isArray(value)) {
		if (value.length > 4096) return { refusal: `an array of ${value.length} entries exceeds the ${MAX_COLLECTION_ENTRIES}-entry limit (#14)` };
		onPath.add(value);
		stack.push({
			kind: "leave",
			container: value
		});
		for (const item of value) stack.push({
			kind: "enter",
			value: item,
			depth: depth + 1
		});
		return { cost: cost + 4 };
	}
	const keys = Object.keys(value);
	if (keys.length > 4096) return { refusal: `an object of ${keys.length} keys exceeds the ${MAX_COLLECTION_ENTRIES}-entry limit (#14)` };
	cost += 4;
	onPath.add(value);
	stack.push({
		kind: "leave",
		container: value
	});
	for (const key of keys) {
		cost += key.length;
		stack.push({
			kind: "enter",
			value: value[key],
			depth: depth + 1
		});
	}
	return { cost };
}
/**
* Why an op exceeds the untrusted-payload budget, or `null` to accept it.
* Iterative (no recursion on hostile depth), cycle-tolerant (back-edges are
* skipped and left to A8's canonicalizer). The budget limits visited payload
* values, not time spent executing caller-defined accessors or enumerating
* an object's keys. Called by A8's canonicalizer on the whole op object, so
* envelope fields are inside the budget too. Depth and cycles remain
* canonicalizer-owned.
*/
function opBoundsRefusal(op) {
	let cost = 0;
	const onPath = /* @__PURE__ */ new Set();
	const stack = [{
		kind: "enter",
		value: op,
		depth: 0
	}];
	while (stack.length > 0) {
		const frame = stack.pop();
		if (frame.kind === "leave") {
			onPath.delete(frame.container);
			continue;
		}
		const { value, depth } = frame;
		if (depth > 64) return `op payload nests deeper than 64 levels`;
		cost += 1;
		const visit = queuePayloadChildren(value, depth, onPath, stack, cost);
		if ("refusal" in visit) return visit.refusal;
		cost = visit.cost;
		if (cost > 262144) return `payload exceeds the ${MAX_OP_COST}-unit cost budget (#14)`;
	}
	return null;
}
// node_modules/.pnpm/@comfyorg+comfy-multi-player@0.3.14/node_modules/@comfyorg/comfy-multi-player/dist/widget-identity.js
/**
* Occurrence zero keeps the legacy key so selectors and single-name catalogs
* retain their existing storage. Reserved-looking names are escaped into the
* same tuple encoding, so arbitrary catalog strings cannot collide with a
* later occurrence's doc-internal key.
*/
var OCCURRENCE_PREFIX = "\0widget-occurrence:";
function widgetStorageKey(name, occurrence = 0) {
	return occurrence === 0 && !name.startsWith(OCCURRENCE_PREFIX) ? name : `${OCCURRENCE_PREFIX}${JSON.stringify([name, occurrence])}`;
}
function widgetIdentityFromStorageKey(key) {
	if (!key.startsWith(OCCURRENCE_PREFIX)) return {
		name: key,
		occurrence: 0
	};
	try {
		const parsed = JSON.parse(key.slice(19));
		if (Array.isArray(parsed) && parsed.length === 2 && typeof parsed[0] === "string" && Number.isInteger(parsed[1]) && parsed[1] >= 0) return {
			name: parsed[0],
			occurrence: parsed[1]
		};
	} catch {}
	return {
		name: key,
		occurrence: 0
	};
}
function widgetOccurrenceAt(order, index) {
	const name = order[index];
	let occurrence = 0;
	for (let i = 0; i < index; i++) if (order[i] === name) occurrence++;
	return occurrence;
}
function widgetIndexOf(order, name, occurrence) {
	let seen = 0;
	for (let i = 0; i < order.length; i++) {
		if (order[i] !== name) continue;
		if (seen === occurrence) return i;
		seen++;
	}
	return -1;
}
// node_modules/.pnpm/@comfyorg+comfy-multi-player@0.3.14/node_modules/@comfyorg/comfy-multi-player/dist/widget-form.js
/**
* Node-local widget form (schema Amendment A24).
*
* ## The two shapes this closes
*
* §1.2 resolves a widget name to a projection position through the PINNED
* CATALOG's `widget_order`. That is the right default and it has two reachable
* holes, both of which end with a user's edit silently unavailable:
*
*  1. A class the catalog cannot describe has no `widget_order` and can never
*     get one, so Amendment A2 stores its non-empty positional
*     `widgets_values` whole under `__widgets_opaque`. That round-trips
*     verbatim but is not name-addressable at all: `set_widget` against it is
*     rejected `opaque_widgets`.
*  2. A node whose serializer emits an OBJECT rather than an array (ComfyUI's
*     custom `serialize_widgets`, e.g. the `VHS_*` family) was stored as a
*     name-keyed map of the serializer's OWN keys and then projected back
*     through `widget_order` as a positional ARRAY. The object shape was
*     therefore lost, every key in it that is not a widget was dropped, and
*     for an uncatalogued class `project()` threw for the whole document.
*
* Neither hole is repairable from the end state. Reading an opaque array or a
* serializer's object tells a consumer nothing about which entry is which
* widget, so a repair pass would be re-deriving intent from an end state —
* the same mistake FC-8 names one op over (never re-derive an `add_node`
* payload from a schema on replay), and exactly how a widget write lands on
* the wrong slot.
*
* ## The contract
*
* The PRODUCER declares it, once, on the node it serialized:
*
* ```jsonc
* { "id": 7, "type": "VHS_LoadVideo",
*   "widgets_values": { "video": "clip.mp4", "videopreview": { … }, … },
*   "widgets_values_form": { "order": ["video", "force_rate"] } }
* ```
*
* `order` is the ordered identity of THIS instance's serializable widgets.
* Duplicates are legal — that is the FE-3036 case the catalog cannot express —
* and the occurrence of each entry is its position among equal names, exactly
* as `widget-identity.ts` already defines it for the catalog path.
*
* Everything else is DERIVED here rather than declared, so there is one
* producer obligation instead of four and no field can disagree with another:
* the serialization shape comes from `typeof widgets_values`, the original
* key order from `Object.keys`, and the non-widget residue from the keys
* `order` does not name.
*
* ## What this deliberately does not do
*
* It does not add a second named representation of a widget value. The
* identity-keyed `widgets` Y.Map stays the only place a widget value lives;
* this module stores the LAYOUT beside it ({@link WIDGET_FORM_KEY}) and the
* residue of keys that are not widgets at all. A `set_widget` therefore
* remains one map `set` against one scalar register, so §1.2's positional
* merge corruption cannot arise and the residue cannot drift from the values
* (it never holds one).
*
* It does not relax KA-12. The declaration supplies the producer-owned
* name↔position mapping, so an object/custom-serializer form is closed and
* needs no catalog. Amendment A25 lets an ARRAY form additionally compose
* with catalog-owned dynamic-combo children; that overlay uses only the
* pinned catalog and persists the resulting realized order back into this
* same form. Amendment A26 still uses supplied DynamicGroup metadata to
* validate count writes without replacing that mapping. An undeclared node is
* unaffected — same catalog, same rejections.
*/
/** Producer-supplied node field carrying the declaration (workflow JSON). */
var WIDGET_FORM_FIELD = "widgets_values_form";
/**
* Reserved per-node DOC-INTERNAL key holding the derived form. Never a
* workflow key: `createNodeMap` refuses a payload that carries it and
* `project()` emits {@link WIDGET_FORM_FIELD} in its place.
*/
var WIDGET_FORM_KEY = "__widgets_form";
function refuse(detail) {
	throw new TypeError(`${WIDGET_FORM_FIELD}: ${detail}`);
}
function isPlainRecord$1(value) {
	return typeof value === "object" && value !== null && !Array.isArray(value);
}
__name(isPlainRecord$1, "isPlainRecord");
/**
* Does this node payload opt into A24 at all?
*
* The question every pre-store catalog guard has to ask first, and it is
* deliberately presence-only: whether the declaration is WELL-FORMED is
* {@link parseWidgetValuesForm}'s answer, raised as a refusal rather than
* silently reverting the node to the catalog path. A malformed declaration
* must not be answered with a catalog verdict about a shape the producer
* never claimed.
*/
function declaresWidgetForm(node) {
	return isPlainRecord$1(node) && node["widgets_values_form"] !== void 0;
}
/**
* Validate a producer declaration, or return `null` when the node carries
* none.
*
* Closed by design: an unrecognised key is refused rather than ignored. A
* producer that starts emitting (say) stable ids must land with the consumer
* that reads them, and silently dropping the field would make that
* coordination failure invisible until a value went to the wrong widget.
*/
function parseWidgetValuesForm(raw) {
	if (raw === void 0) return null;
	if (!isPlainRecord$1(raw)) refuse("must be an object with an `order` array");
	const unknownKeys = Object.keys(raw).filter((key) => key !== "order");
	if (unknownKeys.length > 0) refuse(`unknown key(s) ${unknownKeys.join(", ")} — the declaration is closed to {order} (schema Amendment A24)`);
	const order = raw["order"];
	if (!Array.isArray(order) || order.length === 0) refuse("`order` must be a non-empty array of widget names");
	for (const [index, name] of order.entries()) if (typeof name !== "string" || name.length === 0) refuse(`order[${String(index)}] must be a non-empty string`);
	return { order: [...order] };
}
/**
* Derive the stored form and the per-identity widget values from a declared
* node.
*
* Both shapes are checked so that the declaration and the values cannot
* disagree, because every disagreement has a silent wrong answer available:
*
* - an ARRAY must be exactly as long as `order`. Shorter and a declared widget
*   has no value; longer and a value has no identity, which is the `_extra_N`
*   guess this field exists to replace.
* - an OBJECT must own every name in `order`, and `order` must not repeat a
*   name. Object keys are unique, so a repeated name cannot address two
*   values; a missing key would leave a declared widget writable but
*   unprojectable.
*
* Refusal is a `TypeError`, which `mint` surfaces directly and `add_node`
* converts to `invalid_node_payload` — the same path `createNodeMap`'s other
* refusals already take.
*/
function deriveWidgetForm(declared, wv) {
	const order = [...declared.order];
	if (Array.isArray(wv)) return deriveArrayForm(order, wv);
	if (isPlainRecord$1(wv)) return deriveObjectForm(order, wv);
	refuse("declared on a node whose widgets_values is neither an array nor an object");
}
function deriveArrayForm(order, wv) {
	if (wv.length !== order.length) {
		const entries = wv.length === 1 ? "entry" : "entries";
		refuse(`declares ${String(order.length)} widget(s) but widgets_values has ${String(wv.length)} ${entries}`);
	}
	const values = /* @__PURE__ */ new Map();
	order.forEach((name, index) => {
		values.set(widgetStorageKey(name, widgetOccurrenceAt(order, index)), wv[index]);
	});
	return {
		form: {
			shape: "array",
			order
		},
		values
	};
}
function deriveObjectForm(order, wv) {
	const values = /* @__PURE__ */ new Map();
	const declared = /* @__PURE__ */ new Set();
	for (const name of order) {
		if (declared.has(name)) refuse(`order repeats '${name}', which an object-shaped widgets_values cannot address twice`);
		declared.add(name);
		if (!Object.hasOwn(wv, name)) refuse(`declares widget '${name}', which object-shaped widgets_values does not carry`);
		values.set(widgetStorageKey(name, 0), wv[name]);
	}
	const keys = Object.keys(wv);
	const extra = Object.fromEntries(keys.filter((key) => !declared.has(key)).map((key) => [key, wv[key]]));
	const form = {
		shape: "object",
		order,
		keys
	};
	if (Object.keys(extra).length > 0) form.extra = extra;
	return {
		form,
		values
	};
}
/**
* The stored form of an INTEGRATED node, or `null` when the node is not
* self-described.
*
* Shape-checked on read rather than trusted: this key can also arrive as raw
* doc state folded in by a host, and a form whose `order` is unreadable must
* not become a silent mis-projection. An unreadable form reads as "not
* self-described", which routes the node back through the catalog path and its
* loud catalog refusals.
*/
function storedWidgetFormOf(node) {
	const stored = node.get(WIDGET_FORM_KEY);
	if (!isPlainRecord$1(stored)) return null;
	const { shape, order } = stored;
	if (shape !== "array" && shape !== "object") return null;
	if (!Array.isArray(order) || order.length === 0 || order.some((name) => typeof name !== "string")) return null;
	if (shape === "object" && new Set(order).size !== order.length) return null;
	const form = {
		shape,
		order
	};
	if (Array.isArray(stored["keys"])) form.keys = stored["keys"].map(String);
	if (isPlainRecord$1(stored["extra"])) form.extra = stored["extra"];
	return form;
}
/** Is `(name, occurrence)` a widget this node declared? */
function formDeclares(form, name, occurrence) {
	return widgetIndexOf(form.order, name, occurrence) >= 0;
}
/**
* The position `(name, occurrence)` occupies in the declared order, or `-1`.
*
* Exported so a caller holding a SECOND address for the same target — a
* promoted host write's `promoted.value_index` (Amendment A15) — can compare
* the two rather than silently preferring one.
*/
function formIndexOf(form, name, occurrence) {
	return widgetIndexOf(form.order, name, occurrence);
}
/**
* Is `(name, occurrence)` the FINAL occurrence of `name` in a declared order?
* Amendment A23's gate for the `widgets_values_named` passthrough register,
* answered from the node's own declaration instead of the catalog.
*/
function formFinalOccurrence(form, name, occurrence) {
	return formDeclares(form, name, occurrence) && widgetIndexOf(form.order, name, occurrence + 1) < 0;
}
/**
* Rebuild `widgets_values` in the shape the producer serialized, from the
* identity-keyed values plus the stored residue. Catalog-free by
* construction.
*
* The object shape is rebuilt in the ORIGINAL key order (`keys`), with each
* declared widget taking the live value from the `widgets` map and every other
* key taking its verbatim residue. A declared key the map has no value for
* projects as `null`, matching the array shape and §7 rule 2's padding, rather
* than vanishing from the object.
*/
function projectWidgetForm(form, widgets) {
	const read = (name, occurrence) => {
		const key = widgetStorageKey(name, occurrence);
		return widgets?.has(key) === true ? structuredClone(widgets.get(key)) : null;
	};
	if (form.shape === "array") return form.order.map((name, index) => read(name, widgetOccurrenceAt(form.order, index)));
	const declared = new Set(form.order);
	const extra = form.extra ?? {};
	const residue = (key) => Object.hasOwn(extra, key) ? structuredClone(extra[key]) : null;
	const keys = form.keys ?? form.order;
	return Object.fromEntries(keys.map((key) => [key, declared.has(key) ? read(key, 0) : residue(key)]));
}
// node_modules/.pnpm/@comfyorg+comfy-multi-player@0.3.14/node_modules/@comfyorg/comfy-multi-player/dist/doc.js
/**
* Doc layout helpers (schema v4 — docs/multiplayer-schema.md §1) and the
* node ⇄ Y conversion used by mint and the applier.
*
*   doc
*   ├── Y.Map 'nodes'       — key: String(node id) → per-node Y.Map
*   │     └── type: string, pos: number[], flags: Y.Map,
*   │         widgets: Y.Map (widget NAME → value; positional
*   │         widgets_values exists only in projection — §1.2),
*   │         inputs: Y.Array<Y.Map>, outputs: Y.Array<Y.Map>, …
*   ├── Y.Map 'links'       — key: String(link id) → plain link tuple
*   ├── Y.Map 'definitions' — key: subgraph def id → def Y.Map with its own
*   │                         nested 'nodes'/'links' (recursively — §5)
*   ├── Y.Map 'meta'        — schema_version, catalog_version,
*   │                         last_node_id, last_link_id,
*   │                         groups/extra/… passthrough (plain values, §6)
*   ├── Y.Map '__applied'   — op_id → sha256 of the canonical op payload
*   │                         (idempotency + op_id-reuse detection, §4
*   │                         amendment A8; a legacy `1` is a pre-A8 record)
*   ├── Y.Map '__stamps'    — write-target key → [base_version, actor, op_id] (§4),
*   │                         plus counterless grow_request / interior_route rows
*   ├── Y.Map '__link_state' — normalized link id → durable descriptor (§1.5)
*   └── Y.Map '__clock_reservations' — producer identity → reserved counter tuple (§1.6)
*/
/**
* Reserved per-node key holding a whole `widgets_values` array VERBATIM, used
* for a class the pinned catalog does not know and therefore cannot be
* name-decomposed (schema §1.2).
*
* Frontend-only nodes (`Note`, `MarkdownNote`, …) are rendered by the ComfyUI
* frontend and never appear in `object_info`, so they can never appear in a
* catalog derived from it — there is no `widget_order` to key their values by,
* and there never will be. Refusing to mint them made every workflow
* containing a sticky note unmintable (most official templates have one).
*
* This does NOT reintroduce the §1.2 corruption. §1.2 bans ELEMENT-WISE
* merging of a positional array: two writers editing the same index of a
* 7-element `widgets_values`, exchanged as Yjs structs, merge to a length-8
* array and every downstream widget shifts. An opaque value is a single plain
* value under one key — it is never merged element-wise; concurrent writes
* resolve as whole-value LWW, which is the correct semantics for an
* annotation node whose content is one logical value.
*
* The cost, stated: the values under this key are NOT name-addressable, so
* `set_widget` against such a node is rejected (`opaque_widgets`) rather than
* silently dropped — see the applier.
*/
var OPAQUE_WIDGETS_KEY = "__widgets_opaque";
/**
* Whether a node's `widgets_values` must be stored opaquely: a NON-EMPTY
* positional array whose class has no `widget_order` in the pinned catalog.
*
* Deliberately narrow. A `widget_order` that is present but SHORTER than
* `widgets_values` is a *different* case (BE-9176 — see `overflowWidgetName`
* below and `widgetsToYMap`): the class IS catalogued, but the pinned
* `widget_order` under-describes a `COMFY_DYNAMICCOMBO_V3` selection other
* than the one the catalog was built from, not an unknown class. This path is
* only for a class the catalog does not describe at all.
*/
function isOpaqueWidgets(wv, widgetOrder) {
	return widgetOrder === void 0 && Array.isArray(wv) && wv.length > 0;
}
/**
* Positional placeholder name for a `widgets_values` entry beyond the pinned
* catalog's `widget_order` length (BE-9176).
*
* The `WidgetCatalog` this package is handed expands a `COMFY_DYNAMICCOMBO_V3`
* dynamic combo at its FIRST declared key only — catalog acquisition
* (comfy-cli `Graph.widget_order_default`) has no node and no selected value,
* so it cannot know which sub-widgets a *different* selection appends. A real
* node's `widgets_values` for another selection is therefore longer than the
* pinned order, and refusing to mint it — which `widgetsToYMap` used to do —
* loses the whole node over a catalog/value mismatch neither writer caused.
*
* `createNodeMap` names any entry past `widget_order.length` positionally
* instead of throwing: honest about what it does not know (this is NOT the
* sub-widget's real name — this package has no way to learn that from a
* value-blind catalog), stable across repeated mints of the same
* `widgets_values`, and shaped so it can never collide with a real catalog
* name that a `WidgetCatalog` would actually publish. `project()`'s
* `widgetsToPositional` reads the same shape back to its original index
* (schema §7 rule 2), so the round trip `mint()`'s own docstring promises
* still holds for this case.
*
* A placeholder name is not name-addressable in any meaningful sense (nothing
* about `_extra_3` tells a caller which sub-widget it is) — see
* `validateWidgetName`'s dotted-name allowance in `applier.ts` for the
* caller-supplied-name half of this same gap. Recorded as a deliberate,
* catalog-boundary workaround in `docs/decisions/EXCEPTIONS.md` pending a
* value-aware catalog from comfy-cli.
*/
function overflowWidgetName(index) {
	return `_extra_${String(index)}`;
}
var OVERFLOW_WIDGET_NAME_RE = /^_extra_(0|[1-9]\d*)$/;
/**
* Parse an {@link overflowWidgetName}-shaped key back to its absolute
* `widgets_values` index, or `null` when `name` is not shaped like one.
*/
function parseOverflowWidgetName(name) {
	const match = OVERFLOW_WIDGET_NAME_RE.exec(name);
	return match ? Number(match[1]) : null;
}
/**
* Why `name` may not be stored as an overflow slot, or `null` to accept it
* (BE-17528). Only an overflow placeholder can be refused here: a real catalog
* name addresses a position inside the order.
*
* The bound is enforced on BOTH legs of the round trip the BE-9176 workaround
* rests on — mint names an overrun entry positionally, projection reads the
* same shape back — because enforcing it on one leg alone would trade an
* unbounded allocation for a document that mints fine and is then permanently
* unprojectable.
*
* Takes no order, deliberately: {@link MAX_OVERFLOW_WIDGETS} is absolute for
* the reason given there, so neither leg can disagree with the other and no
* document write can move the verdict for a name already stored. A bound
* expressed against the node's expanded order moved under an ordinary
* dynamic-combo selector write, which recreated the very failure above.
*
* The refusal is loud rather than a skip. A beyond-bound name cannot be
* resolved to a position, and the one existing path that tolerates an
* unresolvable overflow name — `widgetsToPositional`'s shadowing branch, for a
* slot whose index the CURRENT dynamic-combo selection has given to a real
* name — is about a value that is still legitimately in the document and
* projects again later. A beyond-bound index never becomes legitimate, so
* silently dropping it would hide the only signal that the document is corrupt.
*
* Accepts a widget NAME or an occurrence-encoded STORAGE KEY (A24) and decodes
* before deciding, so the two legs cannot disagree about which spelling they
* were handed. That is not defensive sugar: the first version of this guard
* read the raw key on the name-keyed mint leg, where the key is caller-supplied
* verbatim, and `{"<occurrence-encoded _extra_1000000>": 1}` therefore MINTED
* and was then permanently unprojectable — the mint-then-refuse failure the
* two-leg design exists to prevent. Decoding here rather than at each call site
* means a future caller cannot reintroduce it by forgetting. Idempotent on a
* plain name, which is what the projection leg passes.
*/
function overflowBoundRefusal(nameOrStorageKey) {
	const { name } = widgetIdentityFromStorageKey(nameOrStorageKey);
	const index = parseOverflowWidgetName(name);
	if (index === null || index < 4096) return null;
	return `overflow widget '${name}' addresses index ${String(index)}, at or past the ${String(MAX_OVERFLOW_WIDGETS)}-slot overflow bound; projecting it would allocate a widgets_values array through that index (BE-17528)`;
}
/**
* WRITE side: which strategy a `widgets_values` payload must use, given the
* pinned catalog's `widget_order` for the node's class and the node's own
* declaration. Used by `createNodeMap` (and therefore by `mint` and
* `add_node`).
*
* A declaration wins over both other strategies. It is per-INSTANCE and the
* catalog is per-CLASS, so for the two shapes A24 exists for the catalog has
* no answer at all; and routing a declared node to `opaque` would store it in
* the one strategy that is not name-addressable, which is the defect.
*/
function widgetStorageFor(wv, widgetOrder, declared) {
	if (declared) return "self";
	return isOpaqueWidgets(wv, widgetOrder) ? "opaque" : "named";
}
/**
* READ side: which strategy a node already stored in the doc is using. A node
* with no widget values at all reads as `named` — the name-keyed map is the
* shape a first write would create, which is exactly what the applier needs to
* know.
*
* `node` must be INTEGRATED (already inserted into a doc): `Y.Map#has` reads
* the integrated map, so a preliminary Y.Map — e.g. a fresh `createNodeMap`
* result before it is `set` into `nodes` — answers `false` for every key. The
* applier and `project` only ever see integrated nodes; the write side uses
* {@link widgetStorageFor} instead.
*/
function widgetStorageOf(node) {
	if (node.has("__widgets_form")) return "self";
	return node.has("__widgets_opaque") ? "opaque" : "named";
}
/** Return a node's durable lifetime, translating a legacy node to life 0. */
function nodeIncarnation(node) {
	const value = node.get(NODE_INCARNATION_KEY);
	return typeof value === "string" && value.length > 0 ? value : "0";
}
/**
* The schema §1 root-map NAMES, as constants.
*
* The writer helpers below and the read-only snapshot surface (`src/read.ts`)
* both address the document by these keys. Naming them once is what keeps the
* two from drifting: a reader that hardcodes `"nodes"` while the layout moves
* silently reads an empty graph, which is the failure mode a consumer
* hand-mirroring the schema has (ADR-DISTRIBUTION-0004).
*/
var ROOT_NODES = "nodes";
var ROOT_LINKS = "links";
var ROOT_DEFINITIONS = "definitions";
var ROOT_META = "meta";
var ROOT_APPLIED = "__applied";
var ROOT_STAMPS = "__stamps";
var ROOT_LINK_STATE = "__link_state";
/** `__stamps` companion-row key tags: counterless rows written beside a stamp. */
var GROW_REQUEST_TAG = "grow_request";
var INTERIOR_ROUTE_TAG = "interior_route";
/** Created lazily by a successful clock admission, never exported from the entrypoint. */
var ROOT_CLOCK_RESERVATIONS = "__clock_reservations";
/** Root map holding one Y.Map per node, keyed by String(node id). */
function nodesMap(doc) {
	return doc.getMap(ROOT_NODES);
}
/** Root map holding one link record per link, keyed by String(link id). */
function linksMap(doc) {
	return doc.getMap(ROOT_LINKS);
}
/**
* Root map holding subgraph definitions, keyed by definition id — first-class
* so interior writes stay bounded (schema §5.1), never a meta blob.
*/
function definitionsMap(doc) {
	return doc.getMap(ROOT_DEFINITIONS);
}
/** Root map holding schema_version, catalog_version, id high-water marks, and passthrough keys. */
function metaMap(doc) {
	return doc.getMap(ROOT_META);
}
/**
* Idempotency bookkeeping: op_id → 1 (schema §4).
*
* FOLLOW-UP (schema §4 rule 1): per-actor watermark compaction is not
* implemented yet — it needs the HOST to assign per-actor contiguous `seq`
* numbers at ingest, which is a doc-host concern, not an applier one. Until
* then the plain map plus snapshot compaction (§4 rule 2, host-owned) is the
* schema's explicitly-conforming implementation.
*/
function appliedMap(doc) {
	return doc.getMap(ROOT_APPLIED);
}
/** LWW bookkeeping: write-target key → winning stamp key (schema §3/§4). */
function stampsMap(doc) {
	return doc.getMap(ROOT_STAMPS);
}
/** First-class durable link intent, keyed by normalized link id (schema v3). */
function linkStateMap(doc) {
	return doc.getMap(ROOT_LINK_STATE);
}
var MUTATION_COUNT = Symbol("comfy-multi-player mutation count");
function countMutation(type) {
	const doc = type.doc;
	if (doc !== null) {
		const instrumented = doc;
		instrumented[MUTATION_COUNT] = (instrumented[MUTATION_COUNT] ?? 0) + 1;
	}
}
function mset(m, key, value) {
	countMutation(m);
	m.set(key, value);
}
function mdel(m, key) {
	countMutation(m);
	m.delete(key);
}
function apush(a, item) {
	countMutation(a);
	a.push([item]);
}
function adel(a, index, length = 1) {
	countMutation(a);
	a.delete(index, length);
}
function isPlainObject(v) {
	return typeof v === "object" && v !== null && !Array.isArray(v);
}
/**
* Whether Yjs can store `value` as a Y.Map VALUE — a faithful mirror of yjs
* `typeMapSet`'s content switch.
*
* `structuredClone` is a necessary but NOT sufficient gate for a value on its
* way into the document: `Map`, `Set`, `RegExp`, `Error` and `ArrayBuffer` all
* clone happily and then throw `Unexpected content type` at the write. That
* throw lands mid-handler — after `widgetsOf` created the widgets map, after
* an autogrow appended its slot, after a node map was half integrated — which
* is the KA-4 / D4 violation of issue #10 with a different trigger. Checking
* up front is what keeps a rejected op byte-identical.
*
* A prototype-stripped or class instance is NOT rejected: `structuredClone`
* turns both into plain objects, so the value that reaches the write is
* storable. Check the CLONE, never the original.
*
* Pinned against a real `Y.Doc` write in `test/reject-no-mutation.regression.test.ts`
* so this cannot drift from the yjs it mirrors.
*/
function isStorableMapValue(value) {
	if (value === null || value === void 0) return true;
	switch (value.constructor) {
		case Number:
		case Object:
		case Boolean:
		case Array:
		case String:
		case Date:
		case BigInt:
		case Uint8Array: return true;
		default: return value instanceof AbstractType || value instanceof Doc;
	}
}
/**
* Whether Yjs can store `value` as a Y.Array ITEM — yjs
* `typeListInsertGenerics`. NEITHER domain contains the other: an array insert
* refuses `undefined` (it throws on a property read), `Date` and `BigInt`,
* which a map accepts; a map refuses an `ArrayBuffer`, which an array accepts.
* A value written both ways — a `connect`'s `link_id` is a destination slot's
* `link` AND an item of the source port's `links` — must satisfy both.
*/
function isStorableArrayItem(value) {
	if (value === void 0) return false;
	if (value === null) return true;
	switch (value.constructor) {
		case Number:
		case Object:
		case Boolean:
		case Array:
		case String:
		case Uint8Array:
		case ArrayBuffer: return true;
		default: return value instanceof AbstractType || value instanceof Doc;
	}
}
/**
* Where a value contains a reference CYCLE that `writeAny` would follow, as a
* path from the value's root (`.a.self`, `[0].back`), or `null`.
*
* A cycle is the one member of the encoding-loss family that is not a
* divergence but a BRICK: yjs accepts a cyclic value like any other
* `ContentAny`, the applier reports success, and `encodeStateAsUpdate` then
* throws `RangeError: Maximum call stack size exceeded` for the rest of the
* document's life — it can never again be snapshotted, persisted, synced, or
* compared for the KA-4 byte-identity assertions, and `project()` throws
* `Converting circular structure to JSON` (issue #14).
*
* The traversal mirrors lib0 `writeAny` EXACTLY, because only what the encoder
* follows can make the encoder diverge:
*  - an `Array` by index, any other object by its own ENUMERABLE keys — so a
*    cycle through a `Map`'s entries is invisible to `writeAny` and is not
*    reported here, while a cycle through an own key of an `Error` is;
*  - a `Uint8Array` is a leaf (`ContentBinary`);
*  - a Y type AS THE VALUE ITSELF is `ContentType`, never walked.
* A shared reference that is not a back-edge (a DAG) is NOT a cycle: `writeAny`
* duplicates it and terminates, so `seen`-style detection would refuse legal
* payloads. The walk is iterative so an adversarially deep payload fails the
* same way it fails today (inside `structuredClone`) rather than by overflowing
* this stack.
*/
function referenceCyclePath(value) {
	if (typeof value !== "object" || value === null) return null;
	if (value instanceof AbstractType || value instanceof Doc) return null;
	if (value instanceof Uint8Array) return null;
	const frameFor = (obj, path) => Array.isArray(obj) ? {
		obj,
		path,
		keys: [],
		next: 0,
		isArray: true
	} : {
		obj,
		path,
		keys: Object.keys(obj),
		next: 0,
		isArray: false
	};
	const nextChild = (frame) => {
		const index = frame.next++;
		if (frame.isArray) return [frame.obj[index], `${frame.path}[${String(index)}]`];
		const key = frame.keys[index];
		return [frame.obj[key], `${frame.path}.${key}`];
	};
	const onPath = /* @__PURE__ */ new Set([value]);
	const stack = [frameFor(value, "")];
	while (stack.length > 0) {
		const frame = stack[stack.length - 1];
		const size = frame.isArray ? frame.obj.length : frame.keys.length;
		if (frame.next >= size) {
			onPath.delete(frame.obj);
			stack.pop();
			continue;
		}
		const [child, childPath] = nextChild(frame);
		if (typeof child !== "object" || child === null) continue;
		if (child instanceof Uint8Array) continue;
		if (onPath.has(child)) return childPath;
		onPath.add(child);
		stack.push(frameFor(child, childPath));
	}
	return null;
}
/**
* Whether a value's OWN encoding is the identity — "will this survive the
* wire", which is a DIFFERENT question from {@link isStorableMapValue}'s "will
* yjs accept the write", and the right one for a gate to ask.
*
* Being accepted is not being transmitted. yjs holds a non-Y value as
* `ContentAny` BY REFERENCE and never inspects it; only lib0 `writeAny` walks
* it, at encode time. Two values yjs accepts at a Y.Map slot do not come back:
*
*  - a `Date` — `writeAny` has no date type, so it takes the generic object
*    branch and writes `{}` plus the value's own enumerable keys, of which a
*    `Date` has none. One replica holds the `Date` and projects an ISO string;
*    every replica that decodes the update holds `{}`. `Date` is documented as
*    a legal widget value, so this is not exotic — it is what any JS producer
*    writes for a timestamp;
*  - a `BigInt` outside int64 — wire type 122 is `writeBigInt64`, which
*    TRUNCATES rather than refusing: `2n**70n` decodes as `0n`. Silent numeric
*    corruption. The boundary is exact and is pinned as such: `2n**63n - 1n`
*    and `-(2n**63n)` survive, the next value either way does not.
*
* SHALLOW, deliberately: a container's interior is not walked, because
* refusing a payload whose INTERIOR does not survive encoding narrows the
* accepted payload domain and is a vocabulary amendment owed a comfy-cli
* counterpart (decision D4). {@link encodingLosses} is the deep form, and is
* still wired into no gate.
*/
function survivesMapEncoding(value) {
	if (typeof value === "bigint") return BigInt.asIntN(64, value) === value;
	if (typeof value !== "object" || value === null) return true;
	if (value instanceof Uint8Array) return true;
	if (value instanceof AbstractType || value instanceof Doc) return true;
	if (Array.isArray(value)) return true;
	const proto = Object.getPrototypeOf(value);
	return proto === Object.prototype || proto === null;
}
/**
* Why a value must be refused before it is written to a Y.Map value slot, or
* `null` to accept it. The single decision point for both gate sites (the
* applier's `assertWritableValue` and `cloneForMap`), so the two cannot drift
* again.
*
* THE BOUNDARY, stated once and enforced here. Three refusals:
* unstorable-by-yjs (unchanged), a reference cycle (issue #14 — a bricked
* document, and neither `JSON.stringify` nor Python's `json.dumps` can express
* one, so no producer loses anything), and the two shallow encoding losses
* above. What is deliberately NOT refused, pending decision D4:
*
*  - anything nested inside an accepted container — the whole of D4;
*  - a boxed `Number`/`String`/`Boolean` object. These are accepted at depth 0
*    today and are just as lossy as a `Date` (`new String("ab")` decodes as
*    `{"0":"a","1":"b"}`, the other two as `{}`), but they are outside the
*    `Date`/`BigInt` set D4's brief names, and refusing them is the same
*    payload-domain narrowing that decision owns. `survivesMapEncoding` reports
*    them truthfully; this gate lets them through on purpose.
*/
function mapValueRefusal(value) {
	if (!isStorableMapValue(value)) return `${describeUnstorable(value)} cannot be stored in a Y.Doc`;
	const cycle = referenceCyclePath(value);
	if (cycle !== null) return describeCycle(cycle);
	if (!survivesMapEncoding(value)) {
		if (isBoxedPrimitive(value)) return null;
		if (typeof value === "bigint") return `BigInt ${String(value)} does not fit int64 and would decode as ${String(BigInt.asIntN(64, value))}`;
		return `${describeUnstorable(value)} does not survive encoding and would decode as {${Object.keys(value).join(", ")}}`;
	}
	return null;
}
/**
* Why a value must be refused before it is written as a Y.Array ITEM, or
* `null`. The array domain is not the map domain (see
* {@link isStorableArrayItem}), and its storability gate ALREADY refuses
* `Date`, `BigInt` and `undefined`, so the only correction it needs is the
* cycle walk.
*
* Not refused, pending D4: an `ArrayBuffer`, which yjs stores as
* `ContentBinary` and which therefore decodes as a `Uint8Array` — lossy in
* type, and outside the cycle/`Date`/`BigInt` set this gate is scoped to.
*/
function arrayItemRefusal(value) {
	if (!isStorableArrayItem(value)) return `${describeUnstorable(value)} cannot be stored in a Y.Array`;
	const cycle = referenceCyclePath(value);
	if (cycle !== null) return describeCycle(cycle);
	return null;
}
function describeCycle(path) {
	return `a reference cycle at ${path === "" ? "the value itself" : path}; the document could never be encoded again (#14)`;
}
function isBoxedPrimitive(value) {
	const ctor = value.constructor;
	return ctor === Number || ctor === String || ctor === Boolean;
}
/**
* Defensive copy of a value destined for a Y.Map value slot, refused up front
* if the doc cannot hold it or could not transmit it. Exported so `mint` gates
* its passthrough writes through the same predicate the node builders use — the
* two sites had drifted, and mint's ungated ones surfaced yjs's raw
* `Unexpected content type` instead.
*/
function cloneForMap(value, what) {
	const cloned = structuredClone(value);
	const refusal = mapValueRefusal(cloned);
	if (refusal !== null) throw new TypeError(`${what}: ${refusal}`);
	return cloned;
}
/** Defensive copy of a value destined for a Y.Array item, refused up front if the doc cannot hold it. */
function cloneForArray(value, what) {
	const cloned = structuredClone(value);
	const refusal = arrayItemRefusal(cloned);
	if (refusal !== null) throw new TypeError(`${what}: ${refusal}`);
	return cloned;
}
function describeUnstorable(value) {
	if (value === void 0) return "undefined";
	const name = value?.constructor?.name;
	return typeof name === "string" && name.length > 0 ? `a ${name}` : "a prototype-less value";
}
function plainToYMap(obj, what) {
	const m = new YMap();
	for (const [k, v] of Object.entries(obj)) m.set(k, cloneForMap(v, `${what}.${k}`));
	return m;
}
/** Input/output slot record → Y.Map. `links` arrays become Y.Arrays; `links: null` is preserved verbatim (schema §7). */
function slotToYMap(slot, what) {
	if (!isPlainObject(slot)) return cloneForArray(slot, what);
	const m = new YMap();
	for (const [k, v] of Object.entries(slot)) if (k === "links" && Array.isArray(v)) {
		const arr = new YArray();
		arr.push(v.map((x, i) => cloneForArray(x, `${what}.links[${String(i)}]`)));
		m.set(k, arr);
	} else m.set(k, cloneForMap(v, `${what}.${k}`));
	return m;
}
/**
* Build the identity-keyed widgets Y.Map (schema §1.2) from a node's
* `widgets_values`. A positional array requires the pinned catalog's
* `widget_order` for the node's type; an already name-keyed record does not.
* Anything else (comfy-cli `_widgets_as_list`: non-list, non-object) reads as
* "no positional values known" — an empty map.
*
* A non-empty positional array for a class with NO `widget_order` never
* reaches here — `createNodeMap` routes it to opaque storage
* ({@link OPAQUE_WIDGETS_KEY}). A `widget_order` that IS present but too
* SHORT (BE-9176: a dynamic-combo selection other than the one the pinned,
* value-blind catalog was built from) no longer throws — the overrun entries
* are named positionally via {@link overflowWidgetName} rather than the whole
* node being lost. This is not silently swallowing a mismatch: every value is
* kept, under a name that cannot be confused with a real catalog entry.
*
* That overrun is BOUNDED, on both shapes (BE-17528 —
* {@link overflowBoundRefusal}). An array whose overrun exceeds the bound is
* refused here rather than stored, so this function cannot mint a node that
* `project()` would then refuse to lay out.
*/
function widgetsToYMap(wv, widgetOrder) {
	const widgets = new YMap();
	if (Array.isArray(wv)) {
		const order = widgetOrder ?? [];
		wv.forEach((v, i) => {
			const name = order[i] ?? overflowWidgetName(i);
			const refusal = overflowBoundRefusal(name);
			if (refusal !== null) throw new TypeError(`widgets_values[${String(i)}]: ${refusal}`);
			const occurrence = i < order.length ? widgetOccurrenceAt(order, i) : 0;
			widgets.set(widgetStorageKey(name, occurrence), cloneForMap(v, `widgets_values[${String(i)}]`));
		});
	} else if (isPlainObject(wv)) for (const [k, v] of Object.entries(wv)) {
		const refusal = overflowBoundRefusal(k);
		if (refusal !== null) throw new TypeError(`widgets_values.${k}: ${refusal}`);
		widgets.set(k, cloneForMap(v, `widgets_values.${k}`));
	}
	return widgets;
}
/**
* Store one node's `widgets_values` under whichever strategy
* {@link widgetStorageFor} picks (schema §1.2 / Amendments A2, A24).
*
* Split out of {@link createNodeMap} so the strategy switch is one unit: each
* arm writes a DIFFERENT set of per-node keys, and that is the part a reader
* has to see together.
*/
function storeWidgetValues(m, wv, widgetOrder, declared) {
	const storage = widgetStorageFor(wv, widgetOrder, declared);
	switch (storage) {
		case "opaque":
			m.set(OPAQUE_WIDGETS_KEY, cloneForMap(wv, "widgets_values"));
			return;
		case "named":
			m.set("widgets", widgetsToYMap(wv, widgetOrder));
			return;
		case "self": {
			const { form, values } = deriveWidgetForm(declared, wv);
			const widgets = new YMap();
			for (const [storageKey, value] of values) widgets.set(storageKey, cloneForMap(value, `widgets_values[${storageKey}]`));
			m.set("widgets", widgets);
			m.set(WIDGET_FORM_KEY, cloneForMap(form, WIDGET_FORM_FIELD));
			return;
		}
		default: assertNever(storage, "createNodeMap: widget-storage strategy");
	}
}
/**
* Build the per-node Y.Map for a workflow node — FAITHFUL passthrough: every
* key present on the source node (and only those) is stored, so projection
* reproduces the node without inventing defaults. Special-cased per schema §1.1:
*
* - `widgets_values` → the IDENTITY-KEYED `widgets` Y.Map (schema §1.2 — the spike
*   proved positional Y.Array widgets corrupt under same-index concurrency).
*   The key is stored even when empty, so key presence round-trips.
*   EXCEPTION: a non-empty positional array for a class absent from the pinned
*   catalog is stored whole under {@link OPAQUE_WIDGETS_KEY} and round-trips
*   verbatim — frontend-only classes (`Note`, `MarkdownNote`) can never have a
*   `widget_order`.
*   SECOND EXCEPTION (A24): a node carrying `widgets_values_form` decomposes
*   its values through its OWN declared order instead of the catalog's, and
*   the derived form — serialization shape, declared order, and the verbatim
*   residue of any serialized key that is not a widget — is stored under
*   {@link WIDGET_FORM_KEY}. The declaration itself is not stored twice;
*   `project()` re-emits it from the form.
* - `flags` → nested Y.Map.
* - `inputs` / `outputs` → Y.Array of slot Y.Maps; `outputs[].links: null`
*   preserved verbatim, arrays become Y.Arrays (schema §7).
* - everything else → plain clone, projected back verbatim.
*
* `widgetOrder` (the pinned catalog's `widget_order` for the node's type) is
* required to decompose a non-empty positional `widgets_values` array; a node
* whose `widgets_values` is already a name-keyed record needs no catalog.
*/
function createNodeMap(node, widgetOrder) {
	const m = new YMap();
	const declared = parseWidgetValuesForm(node[WIDGET_FORM_FIELD]);
	if (declared && !Object.hasOwn(node, "widgets_values")) throw new TypeError(`${WIDGET_FORM_FIELD}: declared on a node that carries no widgets_values`);
	for (const [k, v] of Object.entries(node)) if (k === "widgets_values_form") continue;
	else if (k === "__widgets_opaque" || k === "widgets" || k === "__incarnation" || k === "__widgets_form") throw new TypeError(`createNodeMap(${String(node.type)}): node carries the reserved key '${k}' (doc-internal storage; schema §1.2 — a workflow node carries 'widgets_values')`);
	else if (k === "widgets_values") storeWidgetValues(m, v, widgetOrder, declared);
	else if (k === "flags" && isPlainObject(v)) m.set("flags", plainToYMap(v, "flags"));
	else if ((k === "inputs" || k === "outputs") && Array.isArray(v)) {
		const arr = new YArray();
		arr.push(v.map((slot, i) => slotToYMap(slot, `${k}[${String(i)}]`)));
		m.set(k, arr);
	} else m.set(k, cloneForMap(v, k));
	m.set(NODE_INCARNATION_KEY, "0");
	return m;
}
/**
* Resolve a subgraph instance's `type` to its definition Y.Map: by definition
* id first, then by unique cosmetic `name` as a legacy fallback (mirrors
* comfy-cli `engine._subgraph_defs_by_id` — id always wins, ambiguous names
* never resolve).
*/
function resolveDefinition(doc, key) {
	const all = allDefinitions(doc);
	const byId = all.find((definition) => String(definition.get("id")) === key);
	if (byId) return byId;
	let found = null;
	let count = 0;
	all.forEach((dm) => {
		if (String(dm.get("name") ?? "") === key) {
			count++;
			found = dm;
		}
	});
	return count === 1 ? found : null;
}
function allDefinitions(doc) {
	const all = [];
	const visit = (definition) => {
		all.push(definition);
		const container = definition.get("definitions");
		const nested = container instanceof YMap ? container.get("subgraphs") : void 0;
		if (nested instanceof YMap) nested.forEach((child) => {
			if (child instanceof YMap) visit(child);
		});
	};
	definitionsMap(doc).forEach(visit);
	return all;
}
/**
* Every node `type` that {@link resolveDefinition} maps to the definition
* `defId` addresses: the definition's own map key, plus its cosmetic `name`
* when that name is a legal alias.
*
* Three conditions, and the third is the one that cost a review. A name is an
* alias only when:
*
*  1. no definition owns it as an ID — an id always wins over a name;
*  2. no OTHER definition shares it — an ambiguous name resolves to nothing, so
*     a node typed with it cannot be descended into at all; and
*  3. **the pinned catalogue does not own it as a node CLASS.** A cosmetic
*     display name is user-chosen and unvalidated, and naming a subgraph after
*     the node it wraps is the obvious convention — three shipped cloud-snapshot
*     templates name a definition `WanMoveTrackToVideo`, which is a real backend
*     class instantiated inside that very definition. Counting such a node as an
*     instance rejects a legal interior write with a message that is not even
*     true ("instantiated 2 times" when it is instantiated once). A type the
*     catalogue describes is a class, not a subgraph instance.
*
* Without a catalogue condition 3 cannot be evaluated, and the name is NOT
* treated as an alias. That is deliberate: the name fallback is a legacy path
* (the frontend always writes a definition's UUID into an instance `type`), so
* an unverifiable name is far more likely to be a class than a legacy instance,
* and guessing the other way turns a correctness fix into a false rejection.
* The id half of the count — which is what every non-legacy document uses —
* is unaffected and needs no catalogue.
*/
function definitionAliases(doc, defId, catalog) {
	const aliases = /* @__PURE__ */ new Set([defId]);
	const target = resolveDefinition(doc, defId);
	if (!target) return aliases;
	const defs = definitionsMap(doc);
	defs.forEach((dm, key) => {
		if (dm === target) aliases.add(key);
	});
	const name = String(target.get("name") ?? "");
	if (name === "" || defs.has(name)) return aliases;
	if (!catalog) return aliases;
	if (Object.prototype.hasOwnProperty.call(catalog.types, name)) return aliases;
	let sameName = 0;
	allDefinitions(doc).forEach((dm) => {
		if (String(dm.get("name") ?? "") === name) sameName++;
	});
	if (sameName === 1) aliases.add(name);
	return aliases;
}
/**
* How many nodes (top-level + interior across all definitions) instantiate the
* definition `defId` addresses — the schema §5.3 shared-definition guard input.
*
* This no longer mirrors comfy-cli `engine._count_instances`, which still
* matches the literal id string. That is a deliberate, recorded divergence:
* comfy-cli forks a shared definition where schema §5.3 requires this applier to
* reject, and its own count misses the name-addressed pair the same way this one
* used to. See `docs/decisions/EXCEPTIONS.md`.
*
* Counted by DEFINITION, not by literal type string. `resolveDefinition`
* accepts a definition id or its unique cosmetic name, so one definition can be
* instantiated under either spelling in the same workflow; matching the id
* alone counted such a pair as ONE and let the §5.3 guard pass, so a single
* interior `set_widget` mutated a definition backing two nodes while `applyOps`
* reported success (KA-1: an op is the replication unit — it must not fan out
* to N nodes).
*
* A `nodes` entry that is not a `Y.Map` is a malformed document, and this
* function throws on it rather than skipping it. Skipping would UNDERCOUNT and
* so make the §5.3 guard fail OPEN — quieter, and exactly backwards. The
* interior sweep keeps its long-standing `instanceof` filter because a
* definition whose `nodes` root is unreadable is already handled above it.
*/
function countDefinitionInstances(doc, defId, catalog) {
	const aliases = definitionAliases(doc, defId, catalog);
	let count = 0;
	const visitDefinition = (definition) => {
		const inner = definition.get("nodes");
		if (inner instanceof YMap) inner.forEach((node) => {
			if (node instanceof YMap && aliases.has(String(node.get("type") ?? ""))) count++;
		});
		const container = definition.get("definitions");
		const nested = container instanceof YMap ? container.get("subgraphs") : void 0;
		if (nested instanceof YMap) nested.forEach((child) => {
			if (child instanceof YMap) visitDefinition(child);
		});
	};
	nodesMap(doc).forEach((node, key) => {
		if (!(node instanceof YMap)) throw new TypeError(`countDefinitionInstances: nodes['${String(key)}'] is not a Y.Map (${typeof node}); the document is malformed and the schema §5.3 instance count cannot be trusted`);
		if (aliases.has(String(node.get("type") ?? ""))) count++;
	});
	definitionsMap(doc).forEach((dm) => {
		visitDefinition(dm);
	});
	return count;
}
// node_modules/.pnpm/@comfyorg+comfy-multi-player@0.3.14/node_modules/@comfyorg/comfy-multi-player/dist/schema-version.js
/**
* The KA-11 read gate: schema-version discipline enforced ON READ.
*
* KA-11 requires fail-closed reads. Under the private-alpha policy, `migrate()`
* validates current layouts and refuses older ones; it is not a compatibility
* reader. Nothing forces a caller through it. `project()` actually turns a
* document into the graph every consumer reads, so the gate has to live there
* too — a guard a low-context caller can skip is documentation, not
* enforcement (issue #38).
*
* This module holds the ONE definition of "what schema version does this
* document claim, and may this package read it", so the read path and the
* migration path cannot drift into two conventions. That is literally true,
* not aspirational: `migrate()` calls {@link readSchemaVersion} too — there is
* no second copy of this read anywhere in `src/`.
*/
/**
* The `meta` root's name. Spelled literally rather than reached through
* `doc.ts`'s `metaMap()` on purpose: `Y.Doc#getMap` CREATES an absent root and
* registers it in `doc.share`, which would turn this inspection into a repair.
* See {@link readSchemaVersion}.
*/
var META_ROOT = "meta";
/**
* The document's OWN claim about its layout version, read without
* materializing anything, or `undefined` when there is no readable claim.
*
* "Unreadable" is three cases, and all three are fail-closed for a reader
* (never a default to fill in):
*
*   1. the `meta` root is absent from `doc.share`. Read this precisely: it is
*      NOT true that a root appears in `doc.share` only once it carries
*      content — `Y.Doc#getMap` registers an EMPTY root immediately, and any
*      earlier reader in the process can therefore have put it there (that is
*      the #20 defect: an unconditional `getMap` turns an inspection into a
*      repair). What `doc.share.has()` actually asks is "has this root been
*      integrated — by an incoming update, or by a prior `getMap`", and the
*      point here is only that ASKING it does not create one. A root does
*      arrive over the WIRE only once it carries content — an empty root map
*      is not encoded — which is why a snapshot-forked replica legitimately
*      lacks roots the minting doc had. Case 1 ("absent") and case 2
*      ("present but empty") both yield `undefined`, and both are fail-closed,
*      so the distinction never has to be drawn by a caller;
*   2. `meta` carries no `schema_version`;
*   3. `schema_version` is not a positive integer (a string `"1"`, `null`, a
*      float, `0`, …) — a value that is not a version cannot be compared to
*      one.
*
* Typing a root that is ALREADY present (Yjs `AbstractType` → `Y.Map`, which
* is how a replica's roots arrive from `Y.applyUpdate`) creates no struct and
* no new share key, so this read stays byte-exact under
* `encodeStateAsUpdate` and leaves the `doc.share` key set unchanged. It is a
* client-side REINTERPRETATION of structs the doc already holds: the share
* entry for a root that arrived untyped is replaced by the typed view of the
* same structs, which is what every reader in this package (and the read-only
* surface) does.
*
* Exported from the entrypoint because a host has the same question to answer
* BEFORE it reads, and it already answers the neighbouring one that way. In
* the cloud doc-host sidecar — `Comfy-Org/cloud`,
* `services/agent/dochost/src/server.ts`, pinned at
* `070dce96b4c475a0d926d570eba411f799329817` (FC-10; registry entry
* `cloud/dochost-server` in `docs/upstream-pins.json`) — `requirePin` compares
* `meta.catalog_version` and returns a structured `catalog_mismatch` 400
* rather than letting a throw escape, and `handleProject` calls it before
* `project(doc, catalog)`. The Go client lifts `catalog_mismatch` as a typed
* sentinel; a thrown `SchemaVersionError` currently arrives as a generic
* `apply_error` 400 instead, which is exactly the asymmetry these exports let
* the host close. The gate below stays as the backstop for a caller that does
* not pre-check.
*/
function readSchemaVersion(doc) {
	if (!doc.share.has(META_ROOT)) return void 0;
	const stored = doc.getMap(META_ROOT).get("schema_version");
	if (typeof stored !== "number" || !Number.isInteger(stored) || stored < 1) return void 0;
	return stored;
}
/**
* {@link assertReadableSchema} against an explicit reader version.
*
* NOT re-exported from the entrypoint, deliberately: a caller free to choose
* `expected` could pass the document's own version and switch the gate off.
* It is exported from this module to test explicit reader-version comparisons.
* Older layouts can also be tested through the public reader now that
* `SCHEMA_VERSION` is greater than 1; this helper grants no compatibility path.
*/
function assertSchemaVersionAgainst(doc, context, expected) {
	const stored = readSchemaVersion(doc);
	if (stored === void 0) throw new SchemaVersionError(`${context}: doc has no readable meta.schema_version — refusing to read (fail-closed, schema §10)`);
	if (stored > expected) throw new SchemaVersionError(`${context}: doc schema v${stored} is newer than this package's v${expected} — refusing to read (fail-closed, schema §10)`);
	if (stored < expected) throw new SchemaVersionError(`${context}: doc schema v${stored} is older than this package's v${expected} — re-mint from the source workflow on the host (fail-closed, schema §10)`);
}
/**
* Refuse to read a document whose layout this package cannot describe
* (KA-11). `context` names the read entrypoint for the message.
*
* WHY AN OLDER DOCUMENT IS REFUSED RATHER THAN MIGRATED IN PLACE. `project()`
* is a pure read: it takes a `Y.Doc` and returns JSON, and it is a read ANY
* replica may call — a browser follower included. This is an API rule, not a
* claim about current consumers: `follower-boundary.md` treats an API permitting
* unrestricted document mutation across this boundary as a blocking violation
* "even if current callers behave correctly". Migrating inside a read would
* make a read WRITE the shared document. The direct rule that breaks is
* KA-6 / FC-5: followers never write the shared doc. A host must re-mint an old
* layout from its source workflow under the private-alpha policy, then deliver
* the new lineage through the host's reset protocol. A follower that self-migrated would
* become an independently edited replica, which is then the FC-1 raw-struct
* divergence path (KA-1 says such replicas must exchange semantic ops, and an
* in-place upgrade is not one — it is neither stamped nor in the op log). So
* the version transition stays host-owned. `migrate()` does not convert old
* layouts. Projecting an older layout as-is is not an option either — that IS
* the mis-projection KA-11 names.
*
* Consistent with `migrate()` by construction, and by construction is meant
* literally — both call {@link readSchemaVersion}, so there is no second
* definition of "unreadable" to drift. Same failure type
* (`SchemaVersionError`), same wording for a too-new document, and the same
* refusal to materialize a root on the failure path — a rejected read leaves
* `encodeStateAsUpdate(doc)` byte-identical and `doc.share` untouched.
*
* ONE EXCEPTION to "same failure type", recorded by Amendment A3 for
* `migrate()` and true here for the same reason: a document whose `meta` root
* was integrated as a different concrete Y type surfaces Yjs's own
* constructor-clash `Error` from the `getMap` inside `readSchemaVersion`, not
* a `SchemaVersionError`. It is still fail-closed and still a throw, but a
* consumer matching on the error TYPE must expect it. Pinned by
* `test/schema-version-on-read.test.ts`.
*/
function assertReadableSchema(doc, context) {
	assertSchemaVersionAgainst(doc, context, 5);
}
// node_modules/.pnpm/@comfyorg+comfy-multi-player@0.3.14/node_modules/@comfyorg/comfy-multi-player/dist/events.js
/**
* Invoke a sink without allowing observer failure to affect package semantics.
* Callers must branch on sink presence before constructing an event so the
* default path allocates nothing for telemetry.
*/
function emitCmpEvent(sink, event) {
	try {
		sink(event);
	} catch {}
}
// node_modules/.pnpm/@comfyorg+comfy-multi-player@0.3.14/node_modules/@comfyorg/comfy-multi-player/dist/digest.js
/**
* SHA-256 (FIPS 180-4) over a UTF-8 string, in dependency-free portable JS.
*
* Why hand-rolled rather than a dependency or a platform API: this package's
* only permitted runtime dependency is `yjs` (KA-3 / FC-3), `node:crypto` is
* server-only, and `crypto.subtle.digest` is asynchronous while `applyOps` is
* not. The algorithm is fully specified and every other language has it in its
* standard library, so a cross-language applier reproduces this exactly —
* which is the point: the digest is part of the replicated document.
*
* `test/digest.test.ts` pins this implementation against `node:crypto` over
* NIST vectors, the shipped fixture corpus, and multi-byte/surrogate input.
*/
var K = new Uint32Array([
	1116352408,
	1899447441,
	3049323471,
	3921009573,
	961987163,
	1508970993,
	2453635748,
	2870763221,
	3624381080,
	310598401,
	607225278,
	1426881987,
	1925078388,
	2162078206,
	2614888103,
	3248222580,
	3835390401,
	4022224774,
	264347078,
	604807628,
	770255983,
	1249150122,
	1555081692,
	1996064986,
	2554220882,
	2821834349,
	2952996808,
	3210313671,
	3336571891,
	3584528711,
	113926993,
	338241895,
	666307205,
	773529912,
	1294757372,
	1396182291,
	1695183700,
	1986661051,
	2177026350,
	2456956037,
	2730485921,
	2820302411,
	3259730800,
	3345764771,
	3516065817,
	3600352804,
	4094571909,
	275423344,
	430227734,
	506948616,
	659060556,
	883997877,
	958139571,
	1322822218,
	1537002063,
	1747873779,
	1955562222,
	2024104815,
	2227730452,
	2361852424,
	2428436474,
	2756734187,
	3204031479,
	3329325298
]);
var rotr = (x, n) => x >>> n | x << 32 - n;
/** Lowercase hex SHA-256 of the UTF-8 encoding of `input`. */
function sha256Hex(input) {
	const message = new TextEncoder().encode(input);
	const bitLength = message.length * 8;
	const paddedLength = (message.length + 8 >> 6) + 1 << 6;
	const block = new Uint8Array(paddedLength);
	block.set(message);
	block[message.length] = 128;
	const view = new DataView(block.buffer);
	view.setUint32(paddedLength - 8, Math.floor(bitLength / 4294967296), false);
	view.setUint32(paddedLength - 4, bitLength >>> 0, false);
	const h = new Uint32Array([
		1779033703,
		3144134277,
		1013904242,
		2773480762,
		1359893119,
		2600822924,
		528734635,
		1541459225
	]);
	const w = /* @__PURE__ */ new Uint32Array(64);
	for (let offset = 0; offset < paddedLength; offset += 64) {
		for (let i = 0; i < 16; i++) w[i] = view.getUint32(offset + i * 4, false);
		for (let i = 16; i < 64; i++) {
			const a = w[i - 15];
			const b = w[i - 2];
			const s0 = rotr(a, 7) ^ rotr(a, 18) ^ a >>> 3;
			const s1 = rotr(b, 17) ^ rotr(b, 19) ^ b >>> 10;
			w[i] = w[i - 16] + s0 + w[i - 7] + s1 >>> 0;
		}
		let [a, b, c, d, e, f, g, hh] = [
			h[0],
			h[1],
			h[2],
			h[3],
			h[4],
			h[5],
			h[6],
			h[7]
		];
		for (let i = 0; i < 64; i++) {
			const s1 = rotr(e, 6) ^ rotr(e, 11) ^ rotr(e, 25);
			const ch = e & f ^ ~e & g;
			const t1 = hh + s1 + ch + K[i] + w[i] >>> 0;
			const t2 = (rotr(a, 2) ^ rotr(a, 13) ^ rotr(a, 22)) + (a & b ^ a & c ^ b & c) >>> 0;
			hh = g;
			g = f;
			f = e;
			e = d + t1 >>> 0;
			d = c;
			c = b;
			b = a;
			a = t1 + t2 >>> 0;
		}
		h[0] = h[0] + a >>> 0;
		h[1] = h[1] + b >>> 0;
		h[2] = h[2] + c >>> 0;
		h[3] = h[3] + d >>> 0;
		h[4] = h[4] + e >>> 0;
		h[5] = h[5] + f >>> 0;
		h[6] = h[6] + g >>> 0;
		h[7] = h[7] + hh >>> 0;
	}
	let hex = "";
	for (let i = 0; i < 8; i++) hex += h[i].toString(16).padStart(8, "0");
	return hex;
}
// node_modules/.pnpm/@comfyorg+comfy-multi-player@0.3.14/node_modules/@comfyorg/comfy-multi-player/dist/remap.js
function derivedId(opId, scope, kind, original) {
	return `insert:${opId}:${scope}:${kind}:${encodeURIComponent(JSON.stringify(original))}`;
}
function derivedDefinitionId(opId, scope, original) {
	const hex = sha256Hex(derivedId(opId, scope, "definition", original));
	return `${hex.slice(0, 8)}-${hex.slice(8, 12)}-4${hex.slice(13, 16)}-8${hex.slice(17, 20)}-${hex.slice(20, 32)}`;
}
/**
* A newly derived link id must be a real `number` — ComfyUI_frontend's
* `LinkId` is `number & { __brand }`, unlike `NodeId` (`string | number`), so
* the string form `derivedId` gives every other kind cannot satisfy it
* (ComfyUI_frontend#18458).
*
* `derivedLinkId` folds the digest into the FULL safe-integer range
* (`[1, Number.MAX_SAFE_INTEGER]`, i.e. `[1, 2^53 - 1]`) rather than the
* narrower 52-bit window an earlier revision used, so the mint spends every
* bit of entropy `LinkId`'s numeric type can safely hold (ADR-WORKFLOW-0033 amendment,
* review discussion on PR #245). 32 hex characters (128 bits) are taken from
* the digest before the modulus is applied so the reduction to 53 bits stays
* close to uniform; sha256Hex's 64-character output has plenty to spare.
*/
var LINK_ID_HEX_DIGITS = 32;
/** `2^53 - 1` as a `BigInt`, i.e. `Number.MAX_SAFE_INTEGER` — every candidate lands in `[1, MAX_SAFE_INTEGER]`. */
var SAFE_INTEGER_MODULUS = BigInt(Number.MAX_SAFE_INTEGER);
/**
* Mint a numeric id for a link `insert_workflow` carries — PURELY as a
* function of the op's own content (`opId`, `scope`, `original`), with NO
* document-state dependency (ADR-WORKFLOW-0033 amendment, superseding the
* document-verified retry mint the original revision of this PR shipped).
*
* Christian Byrne's review of the original revision (PR #245, inline on this
* file) found that the retry-against-`taken` design made link identity
* depend on LOCAL ARRIVAL ORDER: if two link seeds shared the same first
* candidate, applying them A-then-B minted A the natural candidate and B the
* next one, while applying B-then-A minted B the natural candidate and A the
* next one — two replicas that apply the same op set in different orders
* could project genuinely different link ids for the same logical links,
* which is exactly the class of bug KA-4 (deterministic/idempotent
* projection) and KA-2 (order-independent identity) exist to rule out.
*
* The fix removes the retry (and the document read it required) entirely:
* the SAME op, applied to ANY document state, in ANY order relative to any
* other op, always derives the SAME numeric id — because nothing but the
* op's own fields feeds the hash. This restores ADR-WORKFLOW-0031's "producers do not
* inspect document state or remap ids" for links too, at the cost of the
* "checked collision-free against this document" property the retry design
* offered: two derived ids (or a derived id and something already persisted)
* can now coincide, with probability bounded by the ~53 bits of entropy
* below (see the KA-5 row in `docs/decisions/EXCEPTIONS.md` for the exact
* figure and why it is an accepted residual risk rather than a defect).
* `applier.ts`'s existing `acceptsLink` still catches a REALIZED collision
* against an already-persisted link at apply time (the same LWW-gated check
* every other `insert_workflow` id kind already goes through) — that check
* is ordinary id-collision handling this package has always had, not new
* state-dependence introduced here, and it resolves by the op-order-
* independent `[base_version, actor, op_id]` stamp comparison, not by
* arrival order.
*/
function derivedLinkId(opId, scope, original) {
	return numericId$1(derivedId(opId, scope, "link", original));
}
/**
* Fold a string seed into `[1, Number.MAX_SAFE_INTEGER]`: 128 bits of its
* sha256 reduced modulo `2^53 - 1`. Pure, so every replica derives the same
* number for the same seed.
*/
function numericId$1(seed) {
	const hex = sha256Hex(seed).slice(0, LINK_ID_HEX_DIGITS);
	return Number(BigInt(`0x${hex}`) % SAFE_INTEGER_MODULUS + 1n);
}
__name(numericId$1, "numericId");
/**
* A group id must be a `number`: ComfyUI_frontend's workflow schema declares
* `groups[].id` as `z.number()` at the root and inside
* `definitions.subgraphs[].groups`, and refuses the whole workflow otherwise.
* Groups therefore take the links' numeric derivation, seeded with the string
* `derivedId` they used to carry verbatim — which is also what lets
* `project.ts` read a document that still stores that string
* (`projectGroupId`) as the same number.
*/
function derivedGroupId(opId, scope, original) {
	return numericId$1(derivedId(opId, scope, "group", original));
}
function linkEndpoints(link) {
	if (Array.isArray(link) && link[1] !== void 0 && link[3] !== void 0) return [link[1], link[3]];
	if (typeof link === "object" && link !== null) {
		const record = link;
		if (record.origin_id !== void 0 && record.target_id !== void 0) return [record.origin_id, record.target_id];
	}
}
function normalizedId(id) {
	return typeof id === "string" ? id : String(id);
}
/**
* Litegraph's synthetic subgraph IO node ids. A subgraph definition's interior
* link reaches the definition's own promoted inputs (`-10`, the input node) and
* exposed outputs (`-20`, the output node) through these sentinels, which are
* deliberately NOT members of the definition's `nodes` array — see the z-image
* turbo template in `test/definition-links-roundtrip.test.ts`. Treating them as
* missing endpoints dropped every promoted-widget link an inserted definition
* carried.
*/
var SUBGRAPH_INPUT_NODE_ID = "-10";
var SUBGRAPH_OUTPUT_NODE_ID = "-20";
function isSubgraphIoNodeId(id) {
	const key = normalizedId(id);
	return key === SUBGRAPH_INPUT_NODE_ID || key === SUBGRAPH_OUTPUT_NODE_ID;
}
function linkId(link) {
	if (Array.isArray(link)) return link[0];
	if (typeof link === "object" && link !== null) return link.id;
}
function linkHasMissingEndpoint(link, hasNode) {
	const endpoints = linkEndpoints(link);
	return endpoints !== void 0 && (!hasNode(endpoints[0]) || !hasNode(endpoints[1]));
}
function remapInputs(inputs, linkIds, droppedLinkIds) {
	if (!Array.isArray(inputs)) return;
	for (const input of inputs) {
		if (typeof input !== "object" || input === null || !("link" in input)) continue;
		const record = input;
		if (record.link === null || record.link === void 0) continue;
		const id = normalizedId(record.link);
		if (droppedLinkIds.has(id)) record.link = null;
		else if (linkIds.has(id)) record.link = linkIds.get(id);
	}
}
/**
* Rewrite one array-of-link-ids field carried by each entry of `records`:
* `links` on a node's output slots, `linkIds` on a definition's own promoted
* input / exposed output declarations. A dropped id is removed from the array
* (the array form of what `remapInputs` does by nulling a scalar `.link`); an
* id that is neither dropped nor remapped passes through untouched.
*/
function remapLinkIdArray(records, field, linkIds, droppedLinkIds) {
	if (!Array.isArray(records)) return;
	for (const entry of records) {
		if (typeof entry !== "object" || entry === null || !Array.isArray(entry[field])) continue;
		const record = entry;
		record[field] = record[field].filter((id) => !droppedLinkIds.has(normalizedId(id))).map((id) => linkIds.get(normalizedId(id)) ?? id);
	}
}
/** A proxyWidgets entry owner of `-1` addresses the instance itself. */
var PROXY_INSTANCE_SENTINEL = "-1";
/**
* Rewrite a subgraph instance's `properties.proxyWidgets` entries, which name
* the promoted widget's interior node by its raw id (`["27", "text"]`), through
* that definition's interior id map. `-1` (the instance itself) and ids the
* definition does not hold pass through untouched.
*/
function remapProxyWidgets(node, interiorIds) {
	const properties = node.properties;
	if (interiorIds === void 0 || typeof properties !== "object" || properties === null) return;
	const proxy = properties.proxyWidgets;
	if (!Array.isArray(proxy)) return;
	for (const entry of proxy) {
		if (!Array.isArray(entry) || entry.length < 1) continue;
		if (normalizedId(entry[0]) === PROXY_INSTANCE_SENTINEL) continue;
		const remapped = interiorIds.get(normalizedId(entry[0]));
		if (remapped !== void 0) entry[0] = remapped;
	}
}
function remapGraph(graph, opId, scope, definitionIds, dropDanglingLinks, isDefinitionInterior = false, interiorNodeIds = () => void 0) {
	const nodes = graph["nodes"];
	const nodeIds = /* @__PURE__ */ new Map();
	const linkIds = /* @__PURE__ */ new Map();
	for (const node of nodes) nodeIds.set(normalizedId(node.id), derivedId(opId, scope, "node", node.id));
	const droppedLinkIds = /* @__PURE__ */ new Set();
	const hasNode = (id) => nodeIds.has(normalizedId(id)) || isDefinitionInterior && isSubgraphIoNodeId(id);
	const links = (graph["links"] ?? []).filter((link) => {
		const dropped = dropDanglingLinks && linkHasMissingEndpoint(link, hasNode);
		if (dropped) droppedLinkIds.add(normalizedId(linkId(link)));
		return !dropped;
	});
	for (const link of links) {
		const id = linkId(link);
		linkIds.set(normalizedId(id), derivedLinkId(opId, scope, id));
	}
	for (const node of nodes) {
		node.id = nodeIds.get(normalizedId(node.id));
		if (definitionIds.has(node.type)) {
			remapProxyWidgets(node, interiorNodeIds(node.type));
			node.type = definitionIds.get(node.type);
		}
		remapInputs(node.inputs, linkIds, droppedLinkIds);
		remapLinkIdArray(node.outputs, "links", linkIds, droppedLinkIds);
	}
	remapLinkIdArray(graph["inputs"], "linkIds", linkIds, droppedLinkIds);
	remapLinkIdArray(graph["outputs"], "linkIds", linkIds, droppedLinkIds);
	graph["links"] = links.map((link) => {
		if (Array.isArray(link)) {
			link[0] = linkIds.get(normalizedId(link[0])) ?? link[0];
			link[1] = nodeIds.get(normalizedId(link[1])) ?? link[1];
			link[3] = nodeIds.get(normalizedId(link[3])) ?? link[3];
		} else if (typeof link === "object" && link !== null) {
			const record = link;
			record.id = linkIds.get(normalizedId(record.id)) ?? record.id;
			record.origin_id = nodeIds.get(normalizedId(record.origin_id)) ?? record.origin_id;
			record.target_id = nodeIds.get(normalizedId(record.target_id)) ?? record.target_id;
		}
		return link;
	});
	if (Array.isArray(graph["groups"])) graph["groups"] = graph["groups"].map((group) => {
		if (typeof group === "object" && group !== null && !Array.isArray(group)) {
			const record = group;
			if (record.id !== void 0) record.id = derivedGroupId(opId, scope, record.id);
		}
		return group;
	});
}
/**
* Deterministically remap every id carried by an insertion op, including
* nested definition graphs.
*
* Every id this function derives — node, link, group, and definition — is a
* PURE function of (`opId`, `scope`, `kind`, `original`) alone (ADR-WORKFLOW-0031,
* amended for links by the ADR-WORKFLOW-0033 revision on PR #245). No document, no
* caller-supplied reservation set, and no state from any other call factors
* into the result: the same `(wf, opId)` pair always produces byte-identical
* output, on any replica, regardless of what else that replica's document
* holds or what order concurrent ops arrive in. This is what makes the
* result safe to compute before touching the target document at all —
* `applier.ts` calls this once per `insert_workflow` application with no
* document in scope yet.
*/
function remapInsertedWorkflowIds(wf, opId) {
	const out = structuredClone(wf);
	out.links ??= [];
	out.groups ??= [];
	const subgraphs = out.definitions?.subgraphs ?? [];
	const definitionIdsByScope = /* @__PURE__ */ new Map();
	const interiorNodeIdsByScope = /* @__PURE__ */ new Map();
	const definitionScopeOf = (scope, original) => `${scope}/definition:${encodeURIComponent(JSON.stringify(original))}`;
	const collect = (definitions, scope) => {
		const definitionIds = /* @__PURE__ */ new Map();
		definitionIdsByScope.set(scope, definitionIds);
		for (const definition of definitions) {
			const original = String(definition["id"]);
			const remapped = derivedDefinitionId(opId, scope, original);
			definitionIds.set(original, remapped);
			const definitionScope = definitionScopeOf(scope, original);
			const interior = /* @__PURE__ */ new Map();
			for (const node of definition["nodes"] ?? []) interior.set(normalizedId(node.id), derivedId(opId, definitionScope, "node", node.id));
			interiorNodeIdsByScope.set(definitionScope, interior);
			const nested = definition["definitions"]?.subgraphs ?? [];
			collect(nested, definitionScope);
		}
	};
	collect(subgraphs, "root");
	/**
	* A definition's interior node can name, by its `type`, a definition
	* genuinely NESTED inside this one (JSON `definitions.subgraphs` — the
	* `childScope`) or — the shape litegraph's own serializer actually
	* produces — a definition this op carries as a FLAT SIBLING of this one:
	* `LGraph.asSerialisable()` never nests a definition inside another
	* definition's own `definitions.subgraphs`. It walks every USED subgraph
	* reachable from the root, however deeply an instance sits, into the
	* single top-level `out.definitions.subgraphs` list it emits alongside
	* the root graph (`findUsedSubgraphIds`), so an interior node that is
	* itself a subgraph instance names a definition that is this
	* definition's SIBLING (the `siblingScope` this definition itself was
	* collected under), not one nested under it.
	*
	* Check the nested scope first, so two definitions nested under different
	* parents that happen to share a raw id (see
	* "scopes repeated nested definition ids to their sibling definition
	* paths") stay distinct, then fall back to the sibling scope. Before this
	* fallback, an interior node that was itself a subgraph instance kept its
	* un-remapped, un-registered blueprint id and materialized as a plain,
	* widget-less node.
	*/
	const definitionIdsAt = (childScope, siblingScope) => {
		const sibling = definitionIdsByScope.get(siblingScope) ?? /* @__PURE__ */ new Map();
		const child = definitionIdsByScope.get(childScope) ?? /* @__PURE__ */ new Map();
		return child.size === 0 ? sibling : new Map([...sibling, ...child]);
	};
	const interiorNodeIdsAt = (childScope, siblingScope) => (definitionId) => interiorNodeIdsByScope.get(definitionScopeOf(childScope, definitionId)) ?? interiorNodeIdsByScope.get(definitionScopeOf(siblingScope, definitionId));
	const rewrite = (definitions, scope) => {
		const definitionIds = definitionIdsByScope.get(scope);
		for (const definition of definitions) {
			const original = String(definition["id"]);
			definition["id"] = definitionIds.get(original);
			const definitionScope = definitionScopeOf(scope, original);
			remapGraph(definition, opId, definitionScope, definitionIdsAt(definitionScope, scope), true, true, interiorNodeIdsAt(definitionScope, scope));
			const nested = definition["definitions"]?.subgraphs ?? [];
			rewrite(nested, definitionScope);
		}
	};
	remapGraph(out, opId, "root", definitionIdsByScope.get("root"), true, false, interiorNodeIdsAt("root", "root"));
	rewrite(subgraphs, "root");
	return out;
}
// node_modules/.pnpm/@comfyorg+comfy-multi-player@0.3.14/node_modules/@comfyorg/comfy-multi-player/dist/dynamic-groups.js
/** A row count outside `min` to the allocation bound; `applyOps` rejects it `dynamic_group_count_out_of_range`. */
var DynamicGroupCountError = class extends TypeError {};
function groupOf(entry, name) {
	const groups = entry?.dynamic_groups;
	return groups && Object.hasOwn(groups, name) ? groups[name] : void 0;
}
function isGroupField(entry, prefix, fields, name) {
	if (!name.startsWith(`${prefix}.`)) return false;
	const suffix = name.slice(prefix.length + 1);
	const dot = suffix.indexOf(".");
	const index = suffix.slice(0, dot);
	return dot > 0 && /^(0|[1-9]\d*)$/.test(index) && Number(index) < maxRows(entry) && fields.includes(suffix.slice(dot + 1));
}
/** Every group may hold this many rows, so all of an entry's rows together stay within one allocation bound. */
function maxRows(entry) {
	const fields = Object.values(entry.dynamic_groups ?? {}).reduce((total, group) => total + group.widgets.length, 0);
	return fields === 0 ? 0 : Math.floor(MAX_OVERFLOW_WIDGETS / fields);
}
/** The controller whose generated row field `name` is, if any. */
function fieldGroupOf(entry, name) {
	if (!entry) return void 0;
	return Object.entries(entry.dynamic_groups ?? {}).find(([prefix, group]) => isGroupField(entry, prefix, group.widgets, name))?.[0];
}
function isDynamicGroupField(entry, name) {
	return fieldGroupOf(entry, name) !== void 0;
}
function assertDynamicGroupOrder(entry, name, order) {
	const group = groupOf(entry, name);
	const controllerIndex = order.indexOf(name);
	if (controllerIndex !== order.lastIndexOf(name)) throw new TypeError(`DynamicGroup controller '${name}' is duplicated in widget order`);
	const generated = order.filter((widget) => isGroupField(entry, name, group.widgets, widget));
	if (generated.length === 0) return controllerIndex >= 0;
	const minimum = groupLayout(entry, name, group.min).order;
	if (controllerIndex < 0 || generated.length !== minimum.length || minimum.some((widget, index) => generated[index] !== widget || order[controllerIndex + 1 + index] !== widget)) throw new TypeError(`DynamicGroup '${name}' generated widget names collide with its minimum-row layout`);
	return controllerIndex >= 0;
}
/** The most copies of `name` one selection can lay out from `names`, walking selectors to the same depth as layout expansion. */
function maxSelectedCopies(entry, name, names, depth) {
	const combos = entry.dynamic_combos ?? {};
	let copies = 0;
	for (const widget of names) {
		if (widget === name) copies++;
		if (!Object.hasOwn(combos, widget) || depth > 32) continue;
		copies += Math.max(0, ...Object.values(combos[widget].options).map((option) => maxSelectedCopies(entry, name, option.widgets, depth + 1)));
	}
	return copies;
}
/**
* Refuse, from the catalog alone, any selection that would lay out a controller
* or its generated rows twice. Refusing on write instead would make the outcome
* depend on which selector write arrived first.
*/
function assertSingleSelection(entry, name, baseOrder, optionOrders) {
	if (maxSelectedCopies(entry, name, baseOrder, 0) > 1) throw new TypeError(`DynamicGroup controller '${name}' can be selected more than once`);
	const fields = groupOf(entry, name).widgets;
	if (optionOrders.some((order) => order.some((widget) => isGroupField(entry, name, fields, widget)))) throw new TypeError(`DynamicGroup '${name}' generated widget names cannot be listed in a DynamicCombo option`);
}
function assertDynamicGroupCatalog(entry) {
	const groups = Object.entries(entry.dynamic_groups ?? {});
	if (groups.length === 0) return;
	const optionOrders = Object.values(entry.dynamic_combos ?? {}).flatMap((combo) => Object.values(combo.options).map((option) => option.widgets));
	const orders = [entry.widget_order, ...optionOrders];
	const owned = new Set(optionOrders.flat());
	const baseOrder = entry.widget_order.filter((widget) => !owned.has(widget));
	for (const [name, group] of groups) {
		if (!Array.isArray(group.widgets) || group.widgets.length === 0 || group.widgets.some((field) => typeof field !== "string" || field.length === 0) || new Set(group.widgets).size !== group.widgets.length) throw new TypeError(`DynamicGroup '${name}' must declare distinct nonempty relative widget names`);
		if (!Number.isSafeInteger(group.min) || !Number.isSafeInteger(group.max) || group.min < 0 || group.min > group.max) throw new TypeError(`DynamicGroup '${name}' must declare integer row bounds with 0 <= min <= max`);
	}
	for (const [name, group] of groups) {
		if (group.min > maxRows(entry)) throw new TypeError(`DynamicGroup '${name}' minimum exceeds the widget allocation bound`);
		if (Object.hasOwn(entry.dynamic_combos ?? {}, name) || isDynamicGroupField(entry, name)) throw new TypeError(`DynamicGroup controller '${name}' collides with another dynamic widget`);
		let controllerFound = false;
		for (const order of orders) {
			const present = assertDynamicGroupOrder(entry, name, order);
			controllerFound ||= present;
		}
		if (!controllerFound) throw new TypeError(`DynamicGroup controller '${name}' is missing from widget order`);
		assertSingleSelection(entry, name, baseOrder, optionOrders);
	}
}
function groupCountRefusal(entry, name, value) {
	const group = groupOf(entry, name);
	if (!group) return null;
	if (typeof value !== "number" || !Number.isSafeInteger(value) || value < group.min || value > maxRows(entry)) return `${name}: expected an integer row count from the group minimum to the widget allocation bound`;
	return null;
}
function groupLayout(entry, name, value) {
	const group = groupOf(entry, name);
	if (!group) return void 0;
	const count = value === void 0 ? group.min : value;
	const refusal = groupCountRefusal(entry, name, count);
	if (refusal) throw new DynamicGroupCountError(refusal);
	const order = [];
	const defaults = /* @__PURE__ */ new Map();
	defaults.set(name, group.min);
	for (let row = 0; row < count; row++) for (const field of group.widgets) {
		const child = `${name}.${String(row)}.${field}`;
		order.push(child);
		if (Object.hasOwn(group.defaults, field)) defaults.set(child, group.defaults[field]);
	}
	return {
		order,
		defaults
	};
}
// node_modules/.pnpm/@comfyorg+comfy-multi-player@0.3.14/node_modules/@comfyorg/comfy-multi-player/dist/dynamic-combos.js
function combosOf(entry) {
	const combos = entry?.dynamic_combos;
	return combos && Object.keys(combos).length > 0 ? combos : void 0;
}
/** Whether widget order depends on selectors or row counts. */
function hasDynamicWidgetLayout(entry) {
	return combosOf(entry) !== void 0 || Object.keys(entry?.dynamic_groups ?? {}).length > 0;
}
/** Every name some option of some selector owns (any selection, any depth). */
function optionOwnedWidgets(entry) {
	const owned = /* @__PURE__ */ new Set();
	for (const combo of Object.values(combosOf(entry) ?? {})) for (const option of Object.values(combo.options)) for (const name of option.widgets) owned.add(name);
	return owned;
}
/**
* The option a selector value picks: the catalog default when the node holds
* no value yet (a fresh node), `undefined` for a value no option has — which,
* as in the frontend and comfy-cli, contributes no sub-slots.
*/
function selectedOption(combo, value) {
	const key = value === void 0 || value === null ? combo.default : String(value);
	return key !== null && Object.hasOwn(combo.options, key) ? combo.options[key] : void 0;
}
/**
* Expand `entry` for one selection. `valueAt(name, index)` returns the
* selector's stored value (`undefined` when none), given its name and its
* positional index in the order built so far; an unstored nested selector
* falls back to its parent option's default for it, then to its own default.
*/
function expand(entry, combos, valueAt, producerOrder = entry.widget_order, declaredGroups = /* @__PURE__ */ new Set()) {
	assertDynamicGroupCatalog(entry);
	const owned = optionOwnedWidgets(entry);
	const order = [];
	const seen = /* @__PURE__ */ new Set();
	const defaults = /* @__PURE__ */ new Map();
	const append = (name) => {
		if (seen.has(name) && (groupOf(entry, name) || isDynamicGroupField(entry, name))) {
			const kind = groupOf(entry, name) ? "controller" : "field";
			throw new TypeError(`DynamicGroup ${kind} '${name}' is duplicated in the selected layout`);
		}
		order.push(name);
		seen.add(name);
	};
	const appendRows = (name, rows) => {
		if (!declaredGroups.has(name)) rows.forEach(append);
	};
	const walk = (names, depth) => {
		for (const name of names) {
			append(name);
			if (depth > 32) continue;
			const index = order.length - 1;
			const stored = valueAt(name, index, widgetOccurrenceAt(order, index));
			const group = groupLayout(entry, name, stored);
			if (group) {
				group.defaults.forEach((value, child) => defaults.set(child, value));
				appendRows(name, group.order);
				continue;
			}
			if (!Object.hasOwn(combos, name)) continue;
			const option = selectedOption(combos[name], stored === void 0 ? defaults.get(name) : stored);
			if (!option) continue;
			for (const [child, value] of Object.entries(option.defaults)) defaults.set(child, value);
			walk(option.widgets, depth + 1);
		}
	};
	walk(producerOrder.filter((name) => !owned.has(name) && (!isDynamicGroupField(entry, name) || declaredGroups.has(fieldGroupOf(entry, name)))), 0);
	return {
		order,
		defaults
	};
}
/** The order for a workflow node's own `widgets_values` (positional array or name-keyed object). */
function widgetOrderForValues(entry, wv) {
	if (!entry) return void 0;
	const combos = combosOf(entry);
	if (!hasDynamicWidgetLayout(entry)) return entry.widget_order;
	if (Array.isArray(wv)) return expand(entry, combos ?? {}, (_name, index) => wv[index]).order;
	if (typeof wv === "object" && wv !== null) {
		const named = wv;
		assertDynamicGroupCatalog(entry);
		for (const name of Object.keys(entry.dynamic_groups ?? {})) {
			if (!Object.hasOwn(named, name)) continue;
			const refusal = groupCountRefusal(entry, name, named[name]);
			if (refusal) throw new DynamicGroupCountError(refusal);
		}
		return expand(entry, combos ?? {}, (name) => Object.hasOwn(named, name) ? named[name] : void 0).order;
	}
	return expand(entry, combos ?? {}, () => void 0).order;
}
/** The layout for a document node's name-keyed widgets map: order plus read-time defaults. */
function widgetLayoutForWidgets(entry, widgets) {
	const combos = combosOf(entry);
	if (!hasDynamicWidgetLayout(entry)) return {
		order: entry.widget_order,
		defaults: /* @__PURE__ */ new Map()
	};
	return expand(entry, combos ?? {}, (name, _index, occurrence) => widgets?.get(widgetStorageKey(name, occurrence)));
}
/** The order for a document node's name-keyed widgets map. */
function widgetOrderForWidgets(entry, widgets) {
	return widgetLayoutForWidgets(entry, widgets).order;
}
/**
* Recompute a self-described ARRAY form's realized order after a selector
* write wins. `producerOrder` may already contain the previous selection's
* children; {@link expand} removes every catalog-owned child before expanding
* the selectors from their stored values, so repeated A→B→A switches remain
* anchored to the same producer-local order. `pending` overlays one register
* write that has not been stored yet, so a caller can lay out the prospective
* selection and refuse it before mutating anything (KA-4).
*/
function widgetOrderForProducerOrder(entry, producerOrder, widgets, pending) {
	const combos = combosOf(entry);
	if (!combos) return [...producerOrder];
	const owned = optionOwnedWidgets(entry);
	return expand(entry, combos, (name, _index, occurrence) => {
		const key = widgetStorageKey(name, occurrence);
		return pending?.key === key ? pending.value : widgets?.get(key);
	}, producerOrder, new Set(producerOrder.filter((name) => groupOf(entry, name) && !owned.has(name)))).order;
}
/**
* The node's projected `widgets_values` length: one past the highest slot
* that holds a stored value OR shows a read-time default.
*/
function projectedLength(layout, widgets) {
	let max = -1;
	layout.order.forEach((name, index) => {
		if (widgets?.has(widgetStorageKey(name, widgetOccurrenceAt(layout.order, index))) || layout.defaults.has(name)) max = Math.max(max, index);
	});
	return max + 1;
}
// node_modules/.pnpm/@comfyorg+comfy-multi-player@0.3.14/node_modules/@comfyorg/comfy-multi-player/dist/mint.js
/**
* mint(): import an existing workflow JSON into a fresh Y.Doc (schema §9 —
* the lazy-mint at cutover). The mint() output is THE bootstrap snapshot:
* every replica forks from it via `Y.applyUpdate(new Y.Doc(),
* Y.encodeStateAsUpdate(minted))` — a replica MUST NEVER independently
* re-seed the same base workflow. Under the v1 Y.Map-keyed layout the
* consequence is silent whole-node LWW clobber of a diverged replica's edits,
* not the Y.Array content doubling schema §9 describes; both halves are
* measured in `docs/INVARIANTS.md` KA-10.
*/
/** Top-level keys that are NOT meta passthrough: structural keys get their own root maps; comfy-cli bookkeeping is never imported. */
var NON_META_KEYS = [
	"nodes",
	"links",
	"definitions",
	"_applied_ops",
	"_widget_stamps"
];
/** Meta keys owned by the doc itself — a workflow must not carry them. */
var RESERVED_META_KEYS = ["schema_version", "catalog_version"];
/** OWN-property lookup: an inherited key such as `__proto__` must read as "missing", not as a catalog entry (#13). */
function widgetOrderFor(catalog, nodeType, wv) {
	if (typeof nodeType !== "string" || !Object.hasOwn(catalog.types, nodeType)) return void 0;
	return widgetOrderForValues(catalog.types[nodeType], wv);
}
/**
* Import `workflow` into a fresh doc:
* - nodes/links into their root maps (widgets decomposed to the name-keyed
*   map through `catalog` — schema §1.2);
* - `definitions.subgraphs` into the first-class `definitions` root map
*   (schema §5.1), with interior node/link mint order preserved in plain
*   `node_order`/`link_order` registers; later interior links retain this
*   imported prefix and project in deterministic stamp order;
*   non-`subgraphs` keys of the definitions container are kept in the internal `__definitions_extra`
*   meta key and merged back at projection;
* - every other top-level key into meta as opaque passthrough (schema §6);
* - `schema_version` + the pinned `catalogVersion` into meta.
*
* `project(mint(w, catalog), catalog)` deep-equals `w` modulo the schema §7
* canonicalization (sorted-by-id node/link order).
*
* Passthrough writes go through the SAME gate as the node builders
* ({@link cloneForMap}), which asks whether the doc can hold the value AND
* whether the value survives its own encoding. Three shapes that minted before
* now do not: a reference cycle (which produced a doc that could never be
* encoded — #14), a `Date`, and a `BigInt` outside int64. None of the three can
* reach `mint` from a JSON producer, since a base workflow always arrives as
* JSON and none of them survives `JSON.stringify`/`json.dumps`.
*
* The gates stay SHALLOW apart from the cycle walk: an unstorable or lossy
* value nested inside an accepted container still passes, and is silently
* coerced at encode time rather than rejected — see {@link encodingLosses} and
* decision D4.
*/
function mint(workflow, catalog, catalogVersion = "") {
	const doc = new Doc();
	doc.transact(() => {
		const meta = metaMap(doc);
		meta.set("schema_version", 5);
		meta.set("catalog_version", catalogVersion);
		nodesMap(doc);
		linksMap(doc);
		definitionsMap(doc);
		appliedMap(doc);
		stampsMap(doc);
		const linkState = linkStateMap(doc);
		for (const [k, v] of Object.entries(workflow)) {
			if (NON_META_KEYS.includes(k)) continue;
			if (RESERVED_META_KEYS.includes(k) || k.startsWith("__")) throw new TypeError(`mint: workflow key '${k}' collides with a reserved doc-meta key`);
			meta.set(k, cloneForMap(v, `mint: workflow.${k}`));
		}
		const nodes = nodesMap(doc);
		for (const node of workflow.nodes ?? []) nodes.set(String(node.id), createNodeMap(node, declaresWidgetForm(node) ? void 0 : widgetOrderFor(catalog, node.type, node.widgets_values)));
		const links = linksMap(doc);
		for (const ln of workflow.links ?? []) {
			const tuple = cloneForMap(ln, "mint: link");
			const state = importedLinkState(tuple, workflow);
			const key = String(tuple[0]);
			links.set(key, tuple);
			if (state === null) linkState.delete(key);
			else linkState.set(key, cloneForMap(state, `mint: link state ${key}`));
		}
		mintWorkflowDefinitions(doc, workflow["definitions"], catalog);
	});
	return doc;
}
function mintWorkflowDefinitions(doc, defsIn, catalog) {
	if (defsIn === void 0 || defsIn === null) return;
	if (typeof defsIn !== "object" || Array.isArray(defsIn)) throw new TypeError("mint: workflow.definitions must be an object");
	const { subgraphs, ...rest } = defsIn;
	const extra = cloneForMap(rest, "mint: workflow.definitions");
	if (Array.isArray(subgraphs) && subgraphs.length === 0) extra["subgraphs"] = [];
	metaMap(doc).set("__definitions_extra", extra);
	const defsRoot = definitionsMap(doc);
	for (const sg of Array.isArray(subgraphs) ? subgraphs : []) {
		if (sg.id === void 0 || sg.id === null) throw new TypeError("mint: definition is missing id");
		defsRoot.set(String(sg.id), mintDefinition(sg, catalog));
	}
}
function nodeId(value, context) {
	if (typeof value === "string" && value.length > 0) return value;
	if (typeof value === "number" && Number.isSafeInteger(value)) return value;
	throw new TypeError(`mint: ${context} must be a non-empty string or safe integer`);
}
function recordAt(value, index, context) {
	if (!Array.isArray(value) || index >= value.length) return null;
	const slot = value[index];
	if (typeof slot !== "object" || slot === null || Array.isArray(slot)) throw new TypeError(`mint: ${context} slot ${String(index)} is not an object`);
	return slot;
}
function retainedNode(workflow, id) {
	for (let index = workflow.nodes.length - 1; index >= 0; index -= 1) {
		const node = workflow.nodes[index];
		if (node !== void 0 && String(node.id) === String(id)) return node;
	}
}
/** Build durable intent only when an imported tuple and both endpoint slot references agree. */
function importedLinkState(raw, workflow) {
	if (!Array.isArray(raw) || raw.length !== 6) throw new TypeError("mint: link tuple must contain exactly six fields");
	const [id, fromNodeId, fromSlot, toNodeId, toSlot] = raw;
	const linkId = nodeId(id, "link tuple id");
	const sourceId = nodeId(fromNodeId, `link ${String(linkId)} source node id`);
	const targetId = nodeId(toNodeId, `link ${String(linkId)} destination node id`);
	if (!Number.isSafeInteger(fromSlot) || fromSlot < 0 || !Number.isSafeInteger(toSlot) || toSlot < 0) throw new TypeError(`mint: link ${String(id)} tuple slots must be non-negative integers`);
	const source = retainedNode(workflow, sourceId);
	const target = retainedNode(workflow, targetId);
	if (source === void 0 || target === void 0) return null;
	const output = recordAt(source.outputs, fromSlot, `link ${String(id)} source output`);
	const input = recordAt(target.inputs, toSlot, `link ${String(id)} destination input`);
	if (output === null || input === null) return null;
	if (!Array.isArray(output["links"]) || !output["links"].some((ref) => (typeof ref === "string" || typeof ref === "number") && String(ref) === String(linkId))) return null;
	if (typeof input["link"] !== "string" && typeof input["link"] !== "number" || String(input["link"]) !== String(linkId)) return null;
	const definitions = workflow["definitions"];
	const subgraphsValue = typeof definitions === "object" && definitions !== null && !Array.isArray(definitions) ? definitions["subgraphs"] : void 0;
	const definition = (Array.isArray(subgraphsValue) ? subgraphsValue.filter((value) => typeof value === "object" && value !== null && !Array.isArray(value)) : []).find((candidate) => String(candidate.id) === String(target.type) || typeof candidate["name"] === "string" && candidate["name"] === target.type);
	const declaredInputs = Array.isArray(definition?.["inputs"]) ? definition["inputs"].filter((value) => typeof value === "object" && value !== null && !Array.isArray(value)) : [];
	const slot = input;
	const name = slot["name"];
	let destination;
	if (typeof name === "string" && declaredInputs.some((declared) => declared["name"] === name)) destination = {
		kind: "promoted",
		to_slot: toSlot,
		name,
		slot: structuredClone(slot)
	};
	else if (String(slot["grow_id"]) === String(id)) destination = {
		kind: "autogrow",
		to_slot: toSlot,
		slot: structuredClone(slot)
	};
	else destination = {
		kind: "concrete",
		to_slot: toSlot,
		slot: structuredClone(slot)
	};
	return {
		version: 1,
		authority: "imported",
		tuple: structuredClone(raw),
		destination
	};
}
/**
* The explicit `links` map key for one interior link of a definition: the
* tuple's `[0]` for the litegraph array form or `id` for the frontend's object
* form. ID-less links receive a collision-free positional key in
* `mintDefinition` after all explicit keys have been reserved.
*/
function definitionLinkKey(ln) {
	if (Array.isArray(ln) && ln[0] !== void 0) return String(ln[0]);
	if (typeof ln === "object" && ln !== null && !Array.isArray(ln)) {
		const id = ln.id;
		if (id !== void 0 && id !== null) return String(id);
	}
}
function mintDefinitionNodes(dm, nodes, catalog) {
	const nm = new YMap();
	const order = [];
	for (const node of nodes) {
		if (node.id === void 0 || node.id === null) throw new TypeError("mint: definition node is missing id");
		const key = String(node.id);
		if (order.includes(key)) throw new TypeError(`mint: duplicate definition node id '${key}'`);
		order.push(key);
		nm.set(key, createNodeMap(node, declaresWidgetForm(node) ? void 0 : widgetOrderFor(catalog, node.type, node.widgets_values)));
	}
	dm.set("nodes", nm);
	dm.set("node_order", order);
}
function mintDefinitionLinks(dm, links) {
	const lm = new YMap();
	const order = [];
	const usedKeys = /* @__PURE__ */ new Set();
	for (const link of links) {
		const key = definitionLinkKey(link);
		if (key === void 0) continue;
		if (usedKeys.has(key)) throw new TypeError(`mint: duplicate definition link id '${key}'`);
		usedKeys.add(key);
	}
	links.forEach((ln, i) => {
		const explicitKey = definitionLinkKey(ln);
		let key = explicitKey ?? `#${String(i)}`;
		if (explicitKey === void 0) {
			const base = key;
			let suffix = 1;
			while (usedKeys.has(key)) {
				key = `${base}~${String(suffix)}`;
				suffix += 1;
			}
			usedKeys.add(key);
		}
		order.push(key);
		lm.set(key, cloneForMap(ln, `mint: definition link ${key}`));
	});
	dm.set("links", lm);
	dm.set("link_order", order);
}
function mintNestedDefinitions(value, catalog) {
	const container = new YMap();
	const { subgraphs, ...extra } = value;
	Object.entries(extra).forEach(([key, entry]) => container.set(key, cloneForMap(entry, `mint: definition.definitions.${key}`)));
	if (Array.isArray(subgraphs)) {
		const nested = new YMap();
		const order = [];
		for (const child of subgraphs) {
			if (child.id === void 0 || child.id === null) throw new TypeError("mint: nested definition is missing id");
			const key = String(child.id);
			if (order.includes(key)) throw new TypeError(`mint: duplicate nested definition id '${key}'`);
			order.push(key);
			nested.set(key, mintDefinition(child, catalog));
		}
		container.set("subgraphs", nested);
		container.set("subgraph_order", order);
	}
	return container;
}
function mintDefinition(sg, catalog) {
	for (const key of [
		"node_order",
		"link_order",
		"__definition_digest"
	]) if (Object.hasOwn(sg, key)) throw new TypeError(`mint: definition key '${key}' is reserved`);
	const dm = new YMap();
	for (const [k, v] of Object.entries(sg)) if (k === "nodes" && Array.isArray(v)) mintDefinitionNodes(dm, v, catalog);
	else if (k === "links" && Array.isArray(v)) mintDefinitionLinks(dm, v);
	else if (k === "definitions" && typeof v === "object" && v !== null && !Array.isArray(v)) dm.set("definitions", mintNestedDefinitions(v, catalog));
	else dm.set(k, cloneForMap(v, `mint: definition.${k}`));
	return dm;
}
// node_modules/.pnpm/@comfyorg+comfy-multi-player@0.3.14/node_modules/@comfyorg/comfy-multi-player/dist/interior-link-order.js
function addInteriorLinkOrder(order, id, stamp, priorAdditions) {
	const ids = order.map(String);
	const wasAdded = Object.hasOwn(priorAdditions, id);
	if (ids.includes(id) && !wasAdded) return ids;
	const additions = {
		...priorAdditions,
		[id]: stamp
	};
	const withId = ids.includes(id) ? ids : [...ids, id];
	const imported = withId.filter((candidate) => !Object.hasOwn(additions, candidate));
	const added = withId.filter((candidate) => Object.hasOwn(additions, candidate));
	added.sort((a, b) => compareStampKeys(additions[a], additions[b]));
	return [...imported, ...added];
}
/** The stored scalar order is already canonical for unchanged-schema readers. */
function projectInteriorLinkOrder(order) {
	return order.map(String);
}
function removeInteriorLinkOrder(order, id) {
	return order.filter((entry) => String(entry) !== id);
}
// node_modules/.pnpm/@comfyorg+comfy-multi-player@0.3.14/node_modules/@comfyorg/comfy-multi-player/dist/project.js
/**
* Canonical projection: Y.Doc → ComfyUI workflow JSON (schema §7).
*
* Pure read; byte-stable for a given doc state so browser and server render
* identical JSON. Canonicalization rules:
*   1. node and link arrays sorted by id (Y.Map is unordered; sorted-by-id IS
*      the canonical order — execution `order` is node state and preserved);
*   2. the identity-keyed `widgets` map is emitted as the positional
*      `widgets_values` array via the pinned catalog's `widget_order`;
*      missing interior names project as null (Python pads with None), and
*      the array length is 1 + the highest widget index present. A node stored
*      opaquely (`__widgets_opaque` — a class the catalog does not know, e.g.
*      the frontend-only `Note`/`MarkdownNote`) emits its array verbatim. An
*      entry `mint()` named past `widget_order`'s length (BE-9176: a
*      dynamic-combo selection the value-blind pinned catalog cannot
*      describe, `doc.ts`'s `overflowWidgetName`) projects back to its
*      original positional index rather than throwing, so `mint()`'s round
*      trip promise holds for this case too. When a dynamic-combo selection
*      later gives that index to a real name, the real name owns it and the
*      overflow value is shadowed (kept, not projected) until the position
*      is free again. A selected option's slot nothing wrote shows that
*      option's default (read-time defaults, `dynamic-combos.ts`);
*   3. numbers serialize as JS numbers;
*   4. `outputs[].links: null` preserved verbatim; an empty Y.Array → `[]`;
*   5. meta passthrough keys project unmodified (schema §6). Doc-internal
*      meta keys (`schema_version`, `catalog_version`, `__`-prefixed) are
*      NOT workflow keys and are excluded.
*
* Subgraph definitions project as `{...extra, subgraphs: [...]}` with
* definitions sorted by id and each definition's interior nodes/links in
* mint order (`node_order`/`link_order`); links added by semantic ops follow
* imported links in deterministic stamp order.
*/
/** Sorted-by-id comparator: numeric when both ids are numbers, else string order. */
function idCompare(a, b) {
	if (typeof a === "number" && typeof b === "number") return a - b;
	const sa = String(a);
	const sb = String(b);
	if (sa < sb) return -1;
	return sa > sb ? 1 : 0;
}
/** Source-output references are link identities, whose canonical order is numeric. */
function linkIdCompare(a, b) {
	const na = Number(a);
	const nb = Number(b);
	if (Number.isFinite(na) && Number.isFinite(nb) && na !== nb) return na - nb;
	return idCompare(a, b);
}
function yMapToObject(m) {
	const obj = Object.create(null);
	m.forEach((v, k) => {
		obj[k] = v instanceof YArray ? v.toArray().map((x) => structuredClone(x)) : structuredClone(v);
	});
	return obj;
}
/** Slot record Y.Map → plain object; nested `links` Y.Array → array, null preserved. */
function projectSlot(slot) {
	if (!(slot instanceof YMap)) return structuredClone(slot);
	return yMapToObject(slot);
}
/** Output slot projection additionally canonicalizes its set-valued source refs. */
function projectOutputSlot(slot) {
	const out = projectSlot(slot);
	if (typeof out !== "object" || out === null) return out;
	const record = out;
	if (Array.isArray(record["links"])) record["links"] = [...record["links"]].sort(linkIdCompare);
	return record;
}
/**
* Resolve a stored widget name back to its positional index: either its
* literal spot in the pinned `widget_order`, or — for an entry `mint()`
* stored past that order's length (BE-9176: a dynamic-combo selection the
* value-blind pinned catalog cannot name) — the index recovered from its
* {@link overflowWidgetName} shape. A placeholder name is only trusted for
* the actual overflow region (`>= order.length`): an index inside the pinned
* order is always resolved by the real catalog name at that position, never
* by a coincidentally-shaped one, so a genuine `widget_order` mismatch there
* still throws exactly as before. Returns `-1` when neither resolves.
*
* Deliberately NOT where the BE-17528 overflow bound lives: a `-1` from here
* is "no position", which {@link widgetsToPositional}'s shadowing branch
* legitimately treats as "not projected right now". A beyond-bound index must
* be a refusal instead, so the caller checks `overflowBoundRefusal` before it
* reads this at all. `cloud`'s `catalogpins.ts` `resolvesIn` mirrors this
* function and applies its own, stricter bound on top.
*/
function positionalIndexOf(order, name) {
	const known = order.indexOf(name);
	if (known >= 0) return known;
	const overflow = parseOverflowWidgetName(name);
	return overflow !== null && overflow >= order.length ? overflow : -1;
}
/** Identity-keyed widgets map → positional widgets_values (§7 rule 2). */
function widgetsToPositional(nodeType, widgets, catalog) {
	if (widgets.size === 0) return [];
	const entry = Object.hasOwn(catalog.types, nodeType) ? catalog.types[nodeType] : void 0;
	if (!entry) throw new TypeError(`project: type '${nodeType}' has widget values but is not in the pinned catalog (schema §1.2 — projection is catalog-dependent by design)`);
	const layout = widgetLayoutForWidgets(entry, widgets);
	const order = layout.order;
	const inactive = optionOwnedWidgets(entry);
	const selectionDependent = hasDynamicWidgetLayout(entry);
	let max = -1;
	widgets.forEach((_v, storageKey) => {
		const { name, occurrence } = widgetIdentityFromStorageKey(storageKey);
		const refusal = overflowBoundRefusal(name);
		if (refusal !== null) throw new TypeError(`project: ${nodeType}: ${refusal}`);
		const i = occurrence === 0 ? positionalIndexOf(order, name) : widgetIndexOf(order, name, occurrence);
		if (i < 0 && (inactive.has(name) || isDynamicGroupField(entry, name))) return;
		if (i < 0 && selectionDependent && parseOverflowWidgetName(name) !== null) return;
		if (i < 0) throw new TypeError(`project: widget '${name}' is not in widget_order for ${nodeType}`);
		if (i > max) max = i;
	});
	max = Math.max(max, projectedLength(layout, widgets) - 1);
	const out = [];
	for (let i = 0; i <= max; i++) {
		const name = order[i] ?? overflowWidgetName(i);
		const key = widgetStorageKey(name, i < order.length ? widgetOccurrenceAt(order, i) : 0);
		if (widgets.has(key)) out.push(structuredClone(widgets.get(key)));
		else if (layout.defaults.has(name)) out.push(structuredClone(layout.defaults.get(name)));
		else out.push(null);
	}
	return out;
}
/**
* Project a node's widget values back to positional `widgets_values`,
* dispatching on the node's storage strategy (schema §1.2) rather than on
* whichever of the two storage keys the projection loop happened to reach
* first. Issue #21: the strategy is the thing being decided, so it is the
* thing switched on, and the guard below is what a third strategy trips.
*/
function projectWidgets(nodeType, ym, catalog) {
	const storage = widgetStorageOf(ym);
	switch (storage) {
		case "opaque": return structuredClone(ym.get(OPAQUE_WIDGETS_KEY));
		case "named": return widgetsToPositional(nodeType, ym.get("widgets"), catalog);
		case "self": {
			const form = storedWidgetFormOf(ym);
			const widgets = ym.get("widgets");
			if (!form) return widgetsToPositional(nodeType, widgets, catalog);
			return projectWidgetForm(form, widgets instanceof YMap ? widgets : void 0);
		}
		default: return assertNever(storage, "project: widget-storage strategy");
	}
}
/** Per-node Y.Map → workflow node JSON. Emits exactly the keys stored at mint/apply time. */
function projectNode(ym, catalog) {
	const out = Object.create(null);
	const nodeType = String(ym.get("type") ?? "");
	ym.forEach((v, k) => {
		if (k === "__incarnation") return;
		else if (k === "__widgets_opaque" || k === "widgets" || k === "__widgets_form") {
			out["widgets_values"] = projectWidgets(nodeType, ym, catalog);
			const form = storedWidgetFormOf(ym);
			if (form) out[WIDGET_FORM_FIELD] = { order: [...form.order] };
		} else if (v instanceof YArray) {
			const projector = k === "outputs" ? projectOutputSlot : projectSlot;
			out[k] = v.toArray().map((slot) => projector(slot));
		} else if (v instanceof YMap) out[k] = yMapToObject(v);
		else out[k] = structuredClone(v);
	});
	return out;
}
/**
* Structural gate for one entry of a nodes map (#13).
*
* ## The gate is exactly as wide as "projecting this entry would throw"
*
* Two conditions, and no more. An entry that is not a `Y.Map` cannot be
* iterated by {@link projectNode}; an entry whose authoritative named
* `widgets` slot is not a `Y.Map` cannot be walked by
* {@link widgetsToPositional}. Opaque storage remains authoritative when stale
* named storage is malformed. Everything else a node can carry projects
* verbatim under schema §1.1's passthrough rule — a
* `flags` that is not an object, an `inputs` that is not an array, a blank or
* absent `type`, an `id` that disagrees with its map key. Those are odd, but
* they are READABLE, and this function must not have an opinion about them.
*
* That width is the whole design, and an earlier draft of this gate got it
* wrong in a way worth recording: it also skipped mistyped `flags`/`inputs`/
* `outputs`, a blank `type`, and an id/key disagreement. Every one of those is
* reachable through `mint()` and `applyOps` — `createNodeMap` stores a
* non-plain-object `flags` as a plain clone (§1.1), and `applyAddNode` keys by
* `op.node_id` without requiring `op.node.id` to match. So the read path
* silently deleted nodes the write path had accepted and acknowledged. A gate
* on the read side must never be wider than the throw it is preventing.
*
* ## Why these two are safe to skip, and what a skip costs
*
* Neither remaining condition is reachable through this package's writers:
* `mint`/`applyAddNode` always store a `Y.Map` per node (`createNodeMap`), and
* `widgets` is only ever set to the `Y.Map` built by `widgetsToYMap` — a
* payload carrying its own `widgets` is refused by `createNodeMap`'s
* reserved-key guard. So an entry reaching either branch arrived as corrupt or
* untrusted doc state, e.g. a raw update folded in by the doc host.
*
* **A skipped node is gone for good, not merely hidden.** Schema §4 compaction
* re-mints the document FROM `project(doc)`, so the next compaction writes a
* document in which the skipped entry does not exist. Nothing warns the caller:
* this is the deliberate read-path fail-open of #13 (one corrupt entry must not
* make the whole document unprojectable), and its price is that recovering the
* entry requires the pre-compaction update history. **Any widening of this gate
* is therefore a data-deletion change, and belongs in a schema amendment.**
* Links are projected independently, so a skipped node can leave a link tuple
* referring to an id absent from `nodes`.
*
* ## Catalog-contract violations are NOT skipped
*
* A type with named widget values the pinned catalog does not describe, or a
* widget name absent from `widget_order`, means the caller passed a catalog
* other than the one the doc pins. Per KA-12 / schema §3 pin 4 that fails
* loudly rather than silently dropping nodes: `widgetsToPositional` throws and
* the throw propagates. As of #13's apply-time guards those states are no
* longer reachable through this package's writers either — `applyOps` refuses
* the write that would create them — so a throw here means catalog drift, which
* is exactly what it should mean.
*/
function tryProjectNode(value, catalog) {
	if (!(value instanceof YMap)) return null;
	const storage = widgetStorageOf(value);
	if ((storage === "named" || storage === "self") && value.has("widgets") && !(value.get("widgets") instanceof YMap)) return null;
	return projectNode(value, catalog);
}
/** Definition Y.Map → subgraph JSON, preserving mint order before deterministic additions. */
function projectDefinition(dm, catalog) {
	const out = Object.create(null);
	dm.forEach((v, k) => {
		if (k === "node_order" || k === "link_order" || k.startsWith("__")) return;
		if (k === "nodes" && v instanceof YMap) {
			const order = dm.get("node_order") ?? [...v.keys()].sort();
			out[k] = order.filter((id) => v.has(id)).map((id) => tryProjectNode(v.get(id), catalog)).filter((node) => node !== null);
		} else if (k === "links" && v instanceof YMap) {
			const storedOrder = dm.get("link_order");
			const order = Array.isArray(storedOrder) ? projectInteriorLinkOrder(storedOrder) : [...v.keys()].sort();
			out[k] = order.filter((id) => v.has(id)).map((id) => structuredClone(v.get(id)));
		} else if (k === "definitions" && v instanceof YMap) {
			const nestedOut = Object.create(null);
			v.forEach((nestedValue, nestedKey) => {
				if (nestedKey === "subgraph_order") return;
				if (nestedKey === "subgraphs" && nestedValue instanceof YMap) {
					const order = v.get("subgraph_order") ?? [...nestedValue.keys()].sort();
					nestedOut.subgraphs = order.filter((id) => nestedValue.has(id)).map((id) => nestedValue.get(id)).filter((definition) => definition instanceof YMap).map((definition) => projectDefinition(definition, catalog));
				} else nestedOut[nestedKey] = structuredClone(nestedValue);
			});
			out[k] = nestedOut;
		} else out[k] = structuredClone(v);
	});
	if (Array.isArray(out["groups"])) out["groups"] = projectGroups(out["groups"]);
	return scrubPrivateKeys$1(out);
}
/**
* Groups with a numeric id, as ComfyUI_frontend's schema requires (`id` is
* `z.number()`, and a string refuses the whole workflow). `insert_workflow`
* derives numeric group ids (`remap.ts` `derivedGroupId`); a document written
* before that still stores the string `derivedId`, which reads back here as the
* number that derivation gives for it. Only that derived form is coerced: any
* other string id (a workflow's own, never inserted) is left as it is, so
* `project(mint(wf))` round-trips it. Numeric and absent ids are untouched.
*/
function projectGroups(groups) {
	return groups.map((group) => {
		if (typeof group !== "object" || group === null || Array.isArray(group)) return group;
		const id = group.id;
		return typeof id === "string" && DERIVED_GROUP_ID.test(id) ? {
			...group,
			id: numericId$1(id)
		} : group;
	});
}
/**
* The string `derivedId` `insert_workflow` gave a group before it derived
* numbers: `insert:<opId>:<scope>:group:<original>`. `opId` has no colon, a
* scope may (`root/definition:...`), and `<original>` is
* `encodeURIComponent(JSON.stringify(id))`, which never contains one.
*/
var DERIVED_GROUP_ID = /^insert:[^:]+:.+:group:[^:]*$/;
function scrubPrivateKeys$1(value) {
	if (Array.isArray(value)) return value.map(scrubPrivateKeys$1);
	if (typeof value !== "object" || value === null) return value;
	const out = Object.create(null);
	for (const [key, child] of Object.entries(value)) if (!key.startsWith("__")) out[key] = scrubPrivateKeys$1(child);
	return out;
}
__name(scrubPrivateKeys$1, "scrubPrivateKeys");
// node_modules/.pnpm/@comfyorg+comfy-multi-player@0.3.14/node_modules/@comfyorg/comfy-multi-player/dist/applier.js
/**
* The op applier — a faithful TypeScript port of comfy-cli
* `workflow_ops.apply_op` (op-vocabulary-v1.md §1–§4, §8) onto the v1 Y.Doc
* layout (docs/multiplayer-schema.md), with the widget write path adapted to
* the name-keyed widgets Y.Map (schema §1.2 — the one deliberate departure
* from the positional-array spike prototype).
*
* Guarantees (spike-verified semantics, pinned by the test suite):
*  - idempotent per `op_id` (`__applied`, checked before ANY mutation so a
*    duplicate apply is a byte-level no-op);
*  - LWW for widget writes via `__stamps` with the exact
*    `[base_version, actor, op_id]` code-point comparison (vocabulary §8.1);
*  - delete-wins: an op whose target is gone is a silent no-op that still
*    consumes its op_id; malformed/unknown ops are rejected loudly;
*  - abort-remainder batches (vocabulary §4): on failure, ops after the
*    failing index are not applied and the applied prefix is retained;
*  - one Y transaction per op (schema §2.4), preconditions validated before
*    the first mutation so a rejected op leaves the doc untouched — with the
*    exceptions enumerated under VALIDATE BEFORE MUTATE below, which is the
*    qualified statement of this bullet, not a footnote to it. That block owns
*    the count; this bullet deliberately does not repeat it, because the two
*    have disagreed twice.
*
* VALIDATE BEFORE MUTATE (issue #10). Yjs does NOT roll a `transact` body back
* when it throws, so "the doc is untouched on reject" is a property of write
* ORDER inside each handler, not something the transaction gives us. A handler
* that mutates and then throws also skips its `__applied` record, so it is
* silently non-idempotent on retry as well; that combination is a blocking
* KA-4 defect, not a nit.
*
* The preconditions this change actually MOVED ahead of the first
* `mset`/`apush` are: source and destination slot resolution over the full
* numeric domain; the inputcount widget name, its cloneability and its
* CATALOGUE check (`validateWidgetName`, the substance of the Amendment A4
* repair); the grow payload shape; `set_widget`'s value cloneability; and
* `stampKey`'s evaluation.
*
* NOT in that list, deliberately: opaque destinations. `rejectIfOpaqueWidgets`
* already ran above `growInputSlot` beforehand — an earlier version of this
* paragraph claimed it as moved AND omitted `validateWidgetName`, i.e. it was
* wrong in both directions at once, which is the defect the rule at the end of
* this block names.
*
* The digest canonicalizer first bounds the depth and shape of the WHOLE op
* envelope before the idempotency gate. Separately, a value that reaches a
* write must be encodable by its destination Yjs type, not merely
* structured-cloneable ({@link mapValueRefusal} /
* {@link arrayItemRefusal}), and `delete_node`'s `removed_links` must be
* iterable before the node is deleted. The first gate protects canonical op
* identity; the latter gates define what may enter Yjs maps and arrays.
*
* The value gates also reject reference cycles at the WRITE sites. This is
* independently necessary for `mint`; in `applyOps`, A8's whole-op depth gate
* encounters a cycle first and reports `payload_too_deep`. A cycle passes
* `structuredClone` and Yjs storage but would make every later
* `encodeStateAsUpdate` throw permanently (#14).
*
* The write predicate is encodability rather than storability: `Date` and
* oversized `BigInt` values are storable but do not survive the wire. The
* predicate deliberately remains shallow apart from the cycle walk; broader
* nested-loss policy remains decision D4.
*
* Separately, "validated before the first write" is about WRITE ORDER, not
* about arrival order. A precondition that must READ the document resolves
* differently on a replica that has already applied a concurrent
* `delete_node`; only the OP-ONLY preconditions are hoisted above the
* delete-wins returns for that reason. Schema §2.5 items 4-8 carve out
* what remains.
*
* A further hole USED to be listed here: `stampKey`'s `Number(stamp[0])` was
* evaluated after the autogrow slot append, so a `Symbol` or throwing-`valueOf`
* `base_version` mutated and then threw. Hoisting `stampKey` into
* `requireOpOnlyValid` — done for a convergence reason, not this one — closed it
* on every `connect` path as a side effect. Measured byte-identical on the grow
* path afterwards and pinned by
* `test/reject-no-mutation.regression.test.ts`. Recorded because an
* enumeration that keeps listing a closed hole is the same defect as one that
* omits an open one.
*/
/**
* Apply a batch of stamped ops to the doc, one transaction per op.
* Idempotent per op_id; convergent under reordering via the
* `[base_version, actor, op_id]` stamp order (schema §3).
*
* Untrusted producers supply inert decoded wire data; in-process objects and
* callbacks must be trusted. Hosts own wire-size limits and JSON decoding
* without a reviver. Payload limits do not sandbox getters, Proxy traps or
* iterators, and rejection guarantees do not cover caller-code mutations.
* See README's input trust boundary and src/limits.ts.
*
* `catalog` (the pinned object_info projection) is needed to decompose an
* `add_node` payload's positional `widgets_values` into the name-keyed
* widgets map, for autogrow collision renames, and to validate widget names;
* without it, catalog-dependent ops that can degrade safely do (widget-name
* validation is skipped — writes are name-keyed either way) and ops that
* cannot are rejected with `catalog_required`.
*/
function applyOps(doc, ops, catalog, context) {
	const bookkeeping = appliedMap(doc);
	const outcomes = [];
	const duplicateIds = /* @__PURE__ */ new Set();
	if (ops.length > 1024) {
		const message = `batch of ${ops.length} ops exceeds the ${MAX_OPS_PER_BATCH}-op limit; rejected before any op was processed (#14)`;
		const result = makeResult({
			outcomes: ops.map((op) => ({
				op_id: opIdentity(op),
				outcome: "rejected",
				reason: {
					code: "malformed_op",
					message
				}
			})),
			ops_seen: bookkeeping.size
		}, ops, duplicateIds);
		if (context?.eventSink !== void 0) emitCmpEvent(context.eventSink, {
			schema_version: 1,
			type: "limit_violation",
			source: "applyOps",
			code: "max_ops_per_batch",
			message
		});
		return result;
	}
	function rejectRemainder(err, op, index) {
		const op_id = opIdentity(op);
		const code = err instanceof OpRejectedError ? err.code : "apply_failed";
		const message = err instanceof Error ? err.message : String(err);
		outcomes.push({
			op_id,
			outcome: "rejected",
			reason: {
				code,
				message
			}
		});
		for (const remainder of ops.slice(index + 1)) outcomes.push({
			op_id: opIdentity(remainder),
			outcome: "rejected",
			reason: {
				code: "batch_aborted",
				message: `not processed because op at index ${index} was rejected`
			}
		});
		if (context?.eventSink !== void 0) {
			const errorClass = err instanceof Error ? "Error" : "NonError";
			emitCmpEvent(context.eventSink, {
				schema_version: 1,
				type: err instanceof OpRejectedError ? "op_rejected" : "applier_error",
				source: "applyOps",
				code,
				message,
				error_name: err instanceof OpRejectedError ? "OpRejectedError" : errorClass,
				op_id,
				batch_index: index
			});
		}
	}
	function applyOne(index) {
		const op = ops[index];
		try {
			validateEnvelope(op);
			const digest = opDigest(op);
			if (bookkeeping.has(op.op_id)) {
				const recorded = bookkeeping.get(op.op_id);
				if (typeof recorded === "string" && recorded !== digest) throw new OpRejectedError("op_id_reuse", `op_id '${op.op_id}' was already applied with a different payload`);
				outcomes.push({
					op_id: op.op_id,
					outcome: "no-op"
				});
				duplicateIds.add(op.op_id);
				return true;
			}
			let outcome = "applied";
			doc.transact(() => {
				outcome = dispatch(doc, op, catalog);
				mset(bookkeeping, op.op_id, digest);
			}, op.actor);
			outcomes.push({
				op_id: op.op_id,
				outcome
			});
			if (outcomes.at(-1)?.outcome === "lww-dropped" && context?.eventSink !== void 0) emitCmpEvent(context.eventSink, {
				schema_version: 1,
				type: "op_conflict",
				source: "applyOps",
				code: "lww_dropped",
				message: "operation lost last-writer-wins conflict",
				op_id: op.op_id,
				batch_index: index
			});
		} catch (err) {
			rejectRemainder(err instanceof DynamicGroupCountError ? new OpRejectedError("dynamic_group_count_out_of_range", err.message) : err, op, index);
			return false;
		}
		return true;
	}
	for (let index = 0; index < ops.length; index++) if (!applyOne(index)) break;
	return makeResult({
		outcomes,
		ops_seen: bookkeeping.size
	}, ops, duplicateIds);
}
/** Remove in 0.3: non-enumerable accessors keep the pre-0.2 test corpus readable during migration. */
function makeResult(result, ops, duplicateIds) {
	Object.defineProperties(result, {
		applied: { get: () => result.outcomes.filter((o) => o.outcome !== "rejected" && !duplicateIds.has(o.op_id)).map((o) => o.op_id) },
		skipped: { get: () => result.outcomes.filter((o) => duplicateIds.has(o.op_id)).map((o) => o.op_id) },
		failed: { get: () => {
			const index = result.outcomes.findIndex((o) => o.outcome === "rejected" && o.reason.code !== "batch_aborted");
			const outcome = result.outcomes[index];
			if (index < 0 || outcome?.outcome !== "rejected") return null;
			return {
				index,
				op: ops[index],
				...outcome.reason
			};
		} },
		applied_count: { get: () => result.outcomes.filter((o) => o.outcome !== "rejected" && !duplicateIds.has(o.op_id)).length },
		version: { get: () => result.ops_seen }
	});
	return result;
}
function opIdentity(op) {
	return typeof op === "object" && op !== null && typeof op.op_id === "string" ? op.op_id : "";
}
function rejectBigIntPayload(value) {
	const bigintStack = [{
		value,
		path: "$"
	}];
	const bigintVisited = /* @__PURE__ */ new Set();
	let bigintVisits = 0;
	function queueChildren(value, path) {
		if (Array.isArray(value)) {
			const firstIndex = Math.max(0, value.length - (MAX_OP_COST - bigintVisits));
			for (let index = value.length - 1; index >= firstIndex; index--) bigintStack.push({
				value: value[index],
				path: `${path}[${index}]`
			});
		} else {
			const keys = Object.keys(value);
			const firstIndex = Math.max(0, keys.length - (MAX_OP_COST - bigintVisits));
			for (let index = keys.length - 1; index >= firstIndex; index--) {
				const key = keys[index];
				const segment = /^[A-Za-z_$][\w$]*$/.test(key) ? `.${key}` : `[${JSON.stringify(key)}]`;
				bigintStack.push({
					value: value[key],
					path: `${path}${segment}`
				});
			}
		}
	}
	while (bigintStack.length > 0 && bigintVisits++ <= 262144) {
		const { value, path } = bigintStack.pop();
		if (typeof value === "bigint") throw new OpRejectedError("malformed_op", `op payload at ${path} is a BigInt and cannot be encoded as JSON`);
		if (typeof value !== "object" || value === null || bigintVisited.has(value)) continue;
		bigintVisited.add(value);
		queueChildren(value, path);
	}
}
/**
* Stable, key-order-independent JSON for an op: object keys sorted by code
* point at every depth, array order preserved, whole envelope included.
*
* NOT stored — see {@link opDigest}. Exposed to tests as the definition of
* what the digest is taken over.
*/
function canonicalJson(value) {
	rejectBigIntPayload(value);
	const bounds = opBoundsRefusal(value);
	if (bounds !== null) throw new OpRejectedError(bounds.includes("nests deeper") ? "payload_too_deep" : "malformed_op", bounds);
	const normalize = (value, depth, path) => {
		if (depth > 64) throw new OpRejectedError("payload_too_deep", `op payload nests deeper than 64 levels`);
		if (Array.isArray(value)) return value.map((child, index) => normalize(child, depth + 1, `${path}[${index}]`));
		if (typeof value === "object" && value !== null) return Object.fromEntries(Object.entries(value).sort(([a], [b]) => codePointCompare(a, b)).map(([key, child]) => {
			const segment = /^[A-Za-z_$][\w$]*$/.test(key) ? `.${key}` : `[${JSON.stringify(key)}]`;
			return [key, normalize(child, depth + 1, `${path}${segment}`)];
		}));
		return value;
	};
	return JSON.stringify(normalize(value, 0, "$"));
}
function canonicalOp(op) {
	return canonicalJson(op);
}
/**
* The value `__applied` records for an op: `sha256(canonicalOp(op))`.
*
* Storing the canonical payload itself is exact but unbounded — measured at
* ~326 bytes/op against schema §4's ≈64 byte budget, which pushes a doc past
* §4's 25%-of-bytes compaction trigger after a few dozen ops and turns every
* crossing into a doc-epoch bump plus a full follower re-fetch. A 64-hex
* digest is ~96 bytes/op and still satisfies ADR-API-0007's "existing `op_id`
* accepted only if canonical bytes are identical": a false accept needs two
* different payloads under the SAME `op_id` whose SHA-256 also collides.
*/
function opDigest(op) {
	return sha256Hex(canonicalOp(op));
}
/**
* Resolve a node type to its catalog entry by OWN property only. Bracket
* indexing walks the prototype chain, so an untrusted `type` of `__proto__`
* (or `constructor`, `toString`, …) resolves to an inherited object and is
* mistaken for a catalog entry with a garbage `widget_order` (#13).
*/
function catalogEntry(catalog, nodeType) {
	if (!catalog || typeof nodeType !== "string") return void 0;
	return Object.hasOwn(catalog.types, nodeType) ? catalog.types[nodeType] : void 0;
}
/**
* The wire boundary (issue #17). THIS, not the type system, is what protects
* the document: the `op` argument is typed for this repo's own call sites, but
* every real caller decoded it from JSON a peer implementation produced, so
* every branch below must assume the value is arbitrary.
*
* It is also the ONLY owner of the deferred-kind rejection. `dispatch` handles
* exactly {@link Op}; `reset_doc` never reaches it because this runs first,
* before the idempotency gate and before any transaction, so the rejected op
* itself mutates nothing and consumes no `op_id`.
*
* Scoped deliberately to THAT OP: `applyOps` is abort-remainder, not
* all-or-nothing (vocabulary §4), so ops earlier in the batch stay applied and
* the DOCUMENT is byte-identical only when the rejected op is the first one.
* See the README's "an op kind this build does not know" paragraph and
* `test/exhaustiveness.test.ts`.
*/
function validateEnvelope(op) {
	if (typeof op !== "object" || op === null || typeof op.op !== "string") throw new OpRejectedError("malformed_op", "op is not an object with a string 'op' kind");
	if (DEFERRED_OPS.includes(op.op)) throw new OpRejectedError("op_deferred", `unknown op '${op.op}' — defined by the vocabulary but deferred (op-vocabulary-v1.md §1.6); rejected until un-deferred by amendment`);
	if (!FROZEN_OPS.includes(op.op)) throw new OpRejectedError("unknown_op", `unknown op '${op.op}'`);
	if (op.op !== "define_subgraph") {
		const ordinary = op;
		if ("subgraph_definition" in ordinary || "definitions" in ordinary || "subgraph_id" in ordinary) throw new OpRejectedError("malformed_op", `${op.op}: definition payloads and subgraph_id targets are only valid on define_subgraph`);
	}
	if (typeof op.op_id !== "string" || op.op_id.length === 0) throw new OpRejectedError("malformed_op", `${op.op}: missing op_id`);
	if (op.base_version !== void 0 && (typeof op.base_version !== "number" || !Number.isSafeInteger(op.base_version) || op.base_version < 0)) throw new OpRejectedError("malformed_op", `${op.op}: base_version must be a non-negative safe integer`);
	if (op.actor !== void 0 && typeof op.actor !== "string") throw new OpRejectedError("malformed_op", `${op.op}: actor must be a string`);
	if (op.stamp !== void 0 && (!Array.isArray(op.stamp) || op.stamp.length !== 2 || typeof op.stamp[0] !== "number" || !Number.isSafeInteger(op.stamp[0]) || op.stamp[0] < 0 || typeof op.stamp[1] !== "string" || op.stamp[1].length === 0)) throw new OpRejectedError("malformed_op", `${op.op}: stamp must be [non_negative_safe_integer, non_empty_string]`);
}
function dispatch(doc, op, catalog) {
	switch (op.op) {
		case "add_node": return applyAddNode(doc, op, catalog);
		case "set_widget": return applySetWidget(doc, op, catalog);
		case "set_node_field": return applySetNodeField(doc, op);
		case "connect": return applyConnect(doc, op, catalog);
		case "disconnect": return applyDisconnect(doc, op);
		case "delete_node": return applyDeleteNode(doc, op, catalog);
		case "clear": return applyClear(doc, op);
		case "define_subgraph": return applyDefineSubgraph(doc, op, catalog);
		case "insert_workflow": return applyInsertWorkflow(doc, op, catalog);
		default: return assertNever(op, "applier.dispatch");
	}
}
function applyDefineSubgraph(doc, op, catalog) {
	if (!isUuid(op.subgraph_id) || !isPlainRecord(op.subgraph_definition) || op.subgraph_definition.id !== op.subgraph_id) throw new OpRejectedError("malformed_op", "define_subgraph: subgraph_id must be a UUID matching subgraph_definition.id");
	validateSubgraphDefinition(op.subgraph_definition, "subgraph_definition");
	if (!catalog) throw new OpRejectedError("catalog_required", "define_subgraph: the pinned catalog is required to encode interior nodes");
	validateDefinitionWidgets(op.subgraph_definition, catalog);
	const digest = definitionDigest(op.subgraph_definition, catalog);
	const definitions = definitionsMap(doc);
	const existing = definitions.get(op.subgraph_id);
	if (existing !== void 0) {
		const existingDigest = definitionDigests(doc)[op.subgraph_id] ?? definitionDigest(existing, catalog);
		if (existingDigest === digest) return "no-op";
		if (digest > existingDigest) {
			assertDefinitionIdsAvailable(doc, op.subgraph_definition, op.subgraph_id);
			const replacement = mintSubmittedDefinition(op, catalog);
			const widgetEdits = definitionWidgetEdits(doc, existing);
			mset(definitions, op.subgraph_id, replacement);
			restoreDefinitionWidgetEdits(doc, replacement, widgetEdits);
			setDefinitionDigest(doc, op.subgraph_id, digest);
			return "applied";
		}
		return "no-op";
	}
	if (resolveDefinition(doc, op.subgraph_id) !== null) throw new OpRejectedError("definition_conflict", `define_subgraph: definition id '${op.subgraph_id}' is already registered`);
	assertDefinitionIdsAvailable(doc, op.subgraph_definition);
	const definition = mintSubmittedDefinition(op, catalog);
	mset(definitions, op.subgraph_id, definition);
	setDefinitionDigest(doc, op.subgraph_id, digest);
	return "applied";
}
function mintSubmittedDefinition(op, catalog) {
	try {
		return mintDefinition(op.subgraph_definition, catalog);
	} catch (error) {
		throw new OpRejectedError("malformed_op", `define_subgraph(${op.subgraph_id}): ${error instanceof Error ? error.message : String(error)}`);
	}
}
function definitionDigest(definition, catalog) {
	return sha256Hex(canonicalJson(canonicalDefinitionValue(definition, catalog)));
}
/** One digest representation for submitted JSON and stored definitions: their public projection. */
function canonicalDefinitionValue(definition, catalog) {
	if (definition instanceof YMap) return projectDefinition(definition, catalog);
	const temporary = new Doc();
	try {
		const minted = mintDefinition(definition, catalog);
		temporary.getMap("definitions").set(String(definition.id), minted);
		return projectDefinition(minted, catalog);
	} finally {
		temporary.destroy();
	}
}
function definitionDigests(doc) {
	const value = metaMap(doc).get("__definition_digests");
	if (!isPlainRecord(value)) return {};
	return Object.fromEntries(Object.entries(value).filter((entry) => typeof entry[1] === "string"));
}
function setDefinitionDigest(doc, id, digest) {
	mset(metaMap(doc), "__definition_digests", {
		...definitionDigests(doc),
		[id]: digest
	});
}
function definitionWidgetEdits(doc, existing) {
	const edits = [];
	for (const targetKey of stampsMap(doc).keys()) {
		let target;
		try {
			target = JSON.parse(targetKey);
		} catch {
			continue;
		}
		if (!Array.isArray(target) || target[0] !== "widget" || !Array.isArray(target[1])) continue;
		const path = target[1].map(String);
		const widget = target[3];
		const occurrence = target[4] === void 0 ? 0 : target[4];
		if (path.length < 2 || typeof widget !== "string" || !Number.isInteger(occurrence) || occurrence < 0) continue;
		const resolved = definitionNodeAtPath(doc, existing, path);
		if (!resolved) continue;
		const oldWidgets = resolved.node.get("widgets");
		const storageKey = widgetStorageKey(widget, occurrence);
		if (oldWidgets instanceof YMap && oldWidgets.has(storageKey)) edits.push({
			targetKey,
			definitionId: resolved.definitionId,
			nodeId: path.at(-1),
			storageKey,
			value: structuredClone(oldWidgets.get(storageKey))
		});
	}
	return edits;
}
function definitionNodeAtPath(doc, root, path) {
	let definitionId = path[0];
	let node = definitionNode(root, definitionId, path[1]);
	if (!node) {
		const instance = nodesMap(doc).get(definitionId);
		if (!(instance instanceof YMap) || String(instance.get("type")) !== String(root.get("id"))) return null;
		definitionId = String(root.get("id"));
		node = definitionNode(root, definitionId, path[1]);
	}
	if (!node) return null;
	for (const nodeId of path.slice(2)) {
		definitionId = String(node.get("type"));
		node = definitionNode(root, definitionId, nodeId);
		if (!node) return null;
	}
	return {
		definitionId,
		node
	};
}
function restoreDefinitionWidgetEdits(doc, replacement, edits) {
	for (const edit of edits) {
		const newWidgets = definitionNode(replacement, edit.definitionId, edit.nodeId)?.get("widgets");
		if (!(newWidgets instanceof YMap)) {
			mdel(stampsMap(doc), edit.targetKey);
			continue;
		}
		mset(newWidgets, edit.storageKey, edit.value);
	}
}
function definitionNode(root, definitionId, nodeId) {
	if (String(root.get("id")) === definitionId) {
		const nodes = root.get("nodes");
		const node = nodes instanceof YMap ? nodes.get(nodeId) : void 0;
		return node instanceof YMap ? node : null;
	}
	const container = root.get("definitions");
	const nested = container instanceof YMap ? container.get("subgraphs") : void 0;
	if (!(nested instanceof YMap)) return null;
	for (const child of nested.values()) if (child instanceof YMap) {
		const node = definitionNode(child, definitionId, nodeId);
		if (node) return node;
	}
	return null;
}
function assertDefinitionIdsAvailable(doc, definition, excludedRootId, submitted = /* @__PURE__ */ new Set()) {
	const visit = (candidate, path) => {
		const id = String(candidate.id);
		if (submitted.has(id)) throw new OpRejectedError("malformed_op", `define_subgraph: duplicate definition id '${id}' at ${path}`);
		submitted.add(id);
		const nested = candidate.definitions;
		if (isPlainRecord(nested) && Array.isArray(nested.subgraphs)) nested.subgraphs.forEach((child, index) => {
			if (isPlainRecord(child)) visit(child, `${path}.definitions.subgraphs[${index}]`);
		});
	};
	visit(definition, "subgraph_definition");
	for (const id of submitted) if (definitionIdExistsOutsideRoot(doc, id, excludedRootId)) throw new OpRejectedError("definition_conflict", `define_subgraph: definition id '${id}' is already registered`);
}
function definitionIdExistsOutsideRoot(doc, id, excludedRootId) {
	const containsId = (definition) => {
		if (String(definition.get("id")) === id) return true;
		const container = definition.get("definitions");
		const nested = container instanceof YMap ? container.get("subgraphs") : void 0;
		if (!(nested instanceof YMap)) return false;
		for (const child of nested.values()) if (child instanceof YMap && containsId(child)) return true;
		return false;
	};
	for (const [rootId, definition] of definitionsMap(doc)) if (rootId !== excludedRootId && definition instanceof YMap && containsId(definition)) return true;
	return false;
}
function isUuid(value) {
	return typeof value === "string" && /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(value);
}
function isPlainRecord(value) {
	if (typeof value !== "object" || value === null || Array.isArray(value)) return false;
	const prototype = Object.getPrototypeOf(value);
	return prototype === Object.prototype || prototype === null;
}
function validateSubgraphDefinition(definition, path) {
	if (!isUuid(definition.id) || !Array.isArray(definition.nodes) || !Array.isArray(definition.links)) throw new OpRejectedError("malformed_op", `define_subgraph: ${path} needs a UUID id plus nodes and links arrays`);
	for (const key of [
		"node_order",
		"link_order",
		"__definition_digest"
	]) if (Object.hasOwn(definition, key)) throw new OpRejectedError("malformed_op", `define_subgraph: ${path} contains reserved key '${key}'`);
	assertUniqueNormalizedIds(definition.nodes, `${path}.nodes`, true);
	assertUniqueNormalizedIds(definition.links, `${path}.links`);
	validateSerializableValue(definition, path);
	const nested = definition.definitions;
	if (nested === void 0) return;
	if (!isPlainRecord(nested) || !Array.isArray(nested.subgraphs)) throw new OpRejectedError("malformed_op", `define_subgraph: ${path}.definitions.subgraphs must be an array`);
	const nestedIds = /* @__PURE__ */ new Set();
	nested.subgraphs.forEach((candidate, index) => {
		const nestedPath = `${path}.definitions.subgraphs[${index}]`;
		if (!isPlainRecord(candidate) || !isUuid(candidate.id)) throw new OpRejectedError("malformed_op", `define_subgraph: ${nestedPath} must be a definition with a UUID id`);
		if (nestedIds.has(candidate.id)) throw new OpRejectedError("malformed_op", `define_subgraph: duplicate definition id '${candidate.id}' at ${nestedPath}`);
		nestedIds.add(candidate.id);
		validateSubgraphDefinition(candidate, nestedPath);
	});
}
function assertUniqueNormalizedIds(values, path, required = false, operation = "define_subgraph") {
	const ids = /* @__PURE__ */ new Set();
	values.forEach((value, index) => {
		let id;
		if (Array.isArray(value)) id = value[0];
		else if (isPlainRecord(value)) id = value.id;
		if (id === void 0 || id === null) {
			if (required) throw new OpRejectedError("malformed_op", `${operation}: missing id at ${path}[${index}]`);
			return;
		}
		const normalized = String(id);
		if (ids.has(normalized)) throw new OpRejectedError("malformed_op", `${operation}: duplicate normalized id '${normalized}' at ${path}[${index}]`);
		ids.add(normalized);
	});
}
function validateDefinitionWidgets(definition, catalog) {
	if (typeof definition.id === "string" && Object.hasOwn(catalog.types, definition.id)) throw new OpRejectedError("malformed_op", `define_subgraph: definition id '${definition.id}' shadows a catalog class`);
	definition.nodes.forEach((candidate) => {
		if (!isPlainRecord(candidate)) throw new OpRejectedError("malformed_op", "define_subgraph: every interior node must be an object");
		rejectUnprojectableWidgets(candidate, candidate.type, candidate.widgets_values, catalogEntry(catalog, candidate.type));
	});
	const nested = definition.definitions;
	if (isPlainRecord(nested) && Array.isArray(nested.subgraphs)) nested.subgraphs.forEach((child) => {
		if (isPlainRecord(child)) validateDefinitionWidgets(child, catalog);
	});
}
function validateSerializableValue(value, path) {
	if (value === null || typeof value === "string" || typeof value === "boolean") return;
	if (typeof value === "number" && Number.isFinite(value)) return;
	if (Array.isArray(value)) {
		value.forEach((child, index) => validateSerializableValue(child, `${path}[${index}]`));
		return;
	}
	if (isPlainRecord(value)) {
		Object.entries(value).forEach(([key, child]) => validateSerializableValue(child, `${path}.${key}`));
		return;
	}
	throw new OpRejectedError("malformed_op", `define_subgraph: ${path} is not JSON-serializable`);
}
function numericId(value) {
	if (typeof value === "number" && Number.isFinite(value)) return value;
	if (typeof value === "string" && /^\d+$/.test(value)) return parseInt(value, 10);
}
function scrubPrivateKeys(value) {
	if (Array.isArray(value)) return value.map(scrubPrivateKeys);
	if (typeof value !== "object" || value === null) return value;
	const clean = {};
	for (const [key, child] of Object.entries(value)) if (!key.startsWith("__")) clean[key] = scrubPrivateKeys(child);
	return clean;
}
function definitionId(value) {
	if (typeof value === "string" && value.length > 0) return value;
	if (typeof value === "number" && Number.isFinite(value)) return String(value);
}
function validateRawGraphIds(nodes, links, path) {
	assertUniqueNormalizedIds(nodes, `${path}.nodes`, true, "insert_workflow");
	assertUniqueNormalizedIds(links, `${path}.links`, true, "insert_workflow");
}
function validateDefinitionInputs(subgraphs, path = "workflow.definitions.subgraphs") {
	const ids = /* @__PURE__ */ new Set();
	subgraphs.forEach((candidate, index) => {
		if (typeof candidate !== "object" || candidate === null || Array.isArray(candidate)) throw new OpRejectedError("malformed_op", "insert_workflow: every subgraph definition must be an object");
		const sg = candidate;
		const id = definitionId(sg["id"]);
		if (id === void 0) throw new OpRejectedError("malformed_op", "insert_workflow: every subgraph definition requires a valid id");
		if (ids.has(id)) throw new OpRejectedError("malformed_op", `insert_workflow: duplicate definition id '${id}' at ${path}[${index}]`);
		ids.add(id);
		if (!Array.isArray(sg["nodes"]) || sg["links"] !== void 0 && !Array.isArray(sg["links"])) throw new OpRejectedError("malformed_op", "insert_workflow: definition nodes and links must be arrays");
		const definitionPath = `${path}[${index}]`;
		validateRawGraphIds(sg["nodes"], sg["links"] ?? [], definitionPath);
		const nested = sg["definitions"]?.subgraphs;
		if (nested !== void 0 && !Array.isArray(nested)) throw new OpRejectedError("malformed_op", "insert_workflow: nested definitions.subgraphs must be an array");
		if (Array.isArray(nested)) validateDefinitionInputs(nested, `${definitionPath}.definitions.subgraphs`);
	});
}
function prepareInsertedWorkflow(op) {
	const workflow = scrubPrivateKeys(op.workflow);
	if (typeof workflow !== "object" || workflow === null || Array.isArray(workflow)) throw new OpRejectedError("malformed_op", "insert_workflow: workflow must be an object");
	const wf = workflow;
	if (!Array.isArray(wf["nodes"]) || wf["links"] !== void 0 && !Array.isArray(wf["links"])) throw new OpRejectedError("malformed_op", "insert_workflow: nodes and links must be arrays");
	const definitions = wf["definitions"];
	if (definitions !== void 0 && (typeof definitions !== "object" || definitions === null || Array.isArray(definitions))) throw new OpRejectedError("malformed_op", "insert_workflow: definitions must be an object");
	const subgraphs = definitions?.subgraphs;
	if (subgraphs !== void 0 && !Array.isArray(subgraphs)) throw new OpRejectedError("malformed_op", "insert_workflow: definitions.subgraphs must be an array");
	if (wf["groups"] !== void 0 && !Array.isArray(wf["groups"])) throw new OpRejectedError("malformed_op", "insert_workflow: groups must be an array");
	validateRawGraphIds(wf["nodes"], wf["links"] ?? [], "workflow");
	validateDefinitionInputs(subgraphs ?? []);
	return remapInsertedWorkflowIds(wf, op.op_id);
}
function applyInsertWorkflow(doc, op, catalog) {
	const wf = prepareInsertedWorkflow(op);
	const remappedSubgraphs = wf["definitions"]?.subgraphs ?? [];
	const nodes = nodesMap(doc);
	const links = linksMap(doc);
	const stamps = stampsMap(doc);
	const stamp = stampKey(op);
	const seenNodes = /* @__PURE__ */ new Set();
	function acceptsNode(candidate) {
		if (typeof candidate !== "object" || candidate === null || Array.isArray(candidate)) throw new OpRejectedError("invalid_node_payload", "insert_workflow: every node must be an object");
		const node = candidate;
		if (node.id === void 0 || typeof node.type !== "string" || node.type.length === 0) throw new OpRejectedError("invalid_node_payload", "insert_workflow: every node requires id and type");
		const key = String(node.id);
		if (seenNodes.has(key)) throw new OpRejectedError("node_id_collision", `insert_workflow: node id '${key}' collides`);
		if (nodes.get(key)) {
			const incumbent = stamps.get(JSON.stringify(["insert_workflow_node", key]));
			if (incumbent === void 0) throw new OpRejectedError("node_id_collision", `insert_workflow: node id '${key}' collides`);
			if (compareStampKeys(stamp, incumbent) <= 0) return false;
		}
		seenNodes.add(key);
		return true;
	}
	for (const candidate of wf["nodes"]) if (!acceptsNode(candidate)) return "lww-dropped";
	const seenLinks = /* @__PURE__ */ new Set();
	const linkWrites = [];
	function acceptsLink(candidate) {
		if (!Array.isArray(candidate) || candidate[0] === void 0 || candidate[1] === void 0 || candidate[3] === void 0) throw new OpRejectedError("malformed_op", "insert_workflow: every link must be a tuple with an id and two endpoints");
		const key = String(candidate[0]);
		if (seenLinks.has(key)) throw new OpRejectedError("link_id_collision", `insert_workflow: link id '${key}' collides`);
		if (links.has(key)) {
			const incumbent = stamps.get(JSON.stringify(["insert_workflow_link", key]));
			if (incumbent === void 0) throw new OpRejectedError("link_id_collision", `insert_workflow: link id '${key}' collides`);
			if (compareStampKeys(stamp, incumbent) <= 0) return false;
		}
		seenLinks.add(key);
		if (linkHasMissingEndpoint(candidate, (id) => nodes.has(String(id)) || seenNodes.has(String(id)))) return true;
		linkWrites.push(candidate);
		return true;
	}
	for (const candidate of wf["links"] ?? []) if (!acceptsLink(candidate)) return "lww-dropped";
	const targetKey = stampTargetKey(op);
	const prior = stamps.get(targetKey);
	if (prior != null && compareStampKeys(stamp, prior) <= 0) return "lww-dropped";
	if (remappedSubgraphs.length > 0 && !catalog) throw new OpRejectedError("catalog_required", "insert_workflow: the pinned catalog is required to encode definitions");
	const cat = catalog ?? { types: {} };
	const defs = definitionsMap(doc);
	const submittedDefinitionIds = /* @__PURE__ */ new Set();
	const definitionWrites = [];
	function prepareDefinition(candidate) {
		if (typeof candidate !== "object" || candidate === null || Array.isArray(candidate)) throw new OpRejectedError("malformed_op", "insert_workflow: every subgraph definition must be an object");
		const sg = candidate;
		const id = definitionId(sg["id"]);
		validateSubgraphDefinition(sg, "workflow.definitions.subgraphs");
		validateDefinitionWidgets(sg, cat);
		assertDefinitionIdsAvailable(doc, sg, void 0, submittedDefinitionIds);
		const digest = definitionDigest(sg, cat);
		definitionWrites.push([
			id,
			mintDefinition(sg, cat),
			digest
		]);
	}
	for (const candidate of remappedSubgraphs) prepareDefinition(candidate);
	const nodeWrites = [];
	function prepareNode(candidate) {
		const node = structuredClone(candidate);
		const wv = node.widgets_values;
		const entry = catalogEntry(catalog, node.type);
		if (!declaresWidgetForm(node)) {
			if (!catalog && Array.isArray(wv) && wv.length > 0) throw new OpRejectedError("catalog_required", `insert_workflow(${node.type}): positional widgets_values needs a catalog`);
			rejectUnprojectableWidgets(node, node.type, wv, entry);
		}
		try {
			nodeWrites.push([
				String(node.id),
				node.id,
				createNodeMap(node, declaresWidgetForm(node) ? void 0 : widgetOrderForValues(entry, node.widgets_values))
			]);
		} catch (err) {
			if (err instanceof DynamicGroupCountError) throw err;
			throw new OpRejectedError("invalid_node_payload", `insert_workflow(${node.type}): ${err instanceof Error ? err.message : String(err)}`);
		}
	}
	for (const candidate of wf["nodes"]) prepareNode(candidate);
	const importedLinkStates = /* @__PURE__ */ new Map();
	function prepareLinkState(link) {
		const key = String(link[0]);
		try {
			importedLinkStates.set(key, importedLinkState(link, wf));
		} catch (err) {
			throw new OpRejectedError("malformed_op", `insert_workflow: ${err instanceof Error ? err.message : String(err)}`);
		}
	}
	for (const link of linkWrites) prepareLinkState(link);
	function commitPreparedWrites() {
		for (const [id, definition, digest] of definitionWrites) {
			mset(defs, id, definition);
			setDefinitionDigest(doc, id, digest);
		}
		for (const link of linkWrites) {
			const key = String(link[0]);
			mset(links, key, cloneForMap(link, "insert_workflow: link"));
			const state = importedLinkStates.get(key) ?? null;
			if (state !== null) mset(linkStateMap(doc), key, cloneForMap(state, `insert_workflow: link state ${key}`));
			mset(stamps, JSON.stringify(["insert_workflow_link", key]), stamp);
		}
		for (const [key, id, nodeMap] of nodeWrites) {
			clearObsoleteWidgetStamps(stamps, key);
			mset(nodeMap, NODE_INCARNATION_KEY, "0");
			mset(nodes, key, nodeMap);
			mset(stamps, JSON.stringify(["insert_workflow_node", key]), stamp);
			mset(stamps, targetKey, stamp);
			reconcileNodeLinkRefs(doc, id, nodeMap);
		}
		if (nodeWrites.length === 0) mset(stamps, targetKey, stamp);
	}
	commitPreparedWrites();
	updateInsertedWorkflowMeta(doc, wf, nodeWrites, linkWrites);
	return nodeWrites.length > 0 || linkWrites.length > 0 || definitionWrites.length > 0 || (wf["groups"]?.length ?? 0) > 0 ? "applied" : "no-op";
}
function updateInsertedWorkflowMeta(doc, wf, nodeWrites, linkWrites) {
	const meta = metaMap(doc);
	if (Array.isArray(wf["groups"])) {
		const currentGroups = Array.isArray(meta.get("groups")) ? meta.get("groups") : [];
		const merged = /* @__PURE__ */ new Map();
		for (const group of [...currentGroups, ...wf["groups"]]) merged.set(canonicalJson(group), group);
		mset(meta, "groups", [...merged.entries()].sort(([a], [b]) => codePointCompare(a, b)).map(([, group]) => group));
	}
	const currentNode = numericId(meta.get("last_node_id")) ?? 0;
	const maxNode = Math.max(currentNode, ...nodeWrites.map(([, id]) => numericId(id) ?? currentNode));
	if (maxNode > currentNode) mset(meta, "last_node_id", maxNode);
}
/**
* Refuse an `add_node` payload whose NAME-KEYED `widgets_values` record could
* never be projected, before it is stored (#13).
*
* A name-keyed record bypasses `widget_order` decomposition, so nothing else
* checks it. If the class is absent from the pinned catalog, or a name is not
* in its `widget_order`, `project()` throws for the WHOLE document on every
* later read — one accepted op permanently poisons the doc, exactly the
* failure `rejectIfOpaqueWidgets` exists to prevent (schema §1.2, §3 pin 4).
* A positional array for an uncatalogued class is NOT this case: it is stored
* opaquely and round-trips verbatim.
*
* A24: neither is a payload that DECLARES its own `widgets_values_form`. The
* whole premise here is that `project()` resolves names through the catalog, so
* a name the catalog does not describe poisons the document — and a declared
* node projects without the catalog, so there is nothing for it to be
* unprojectable against. Its own validation (`deriveWidgetForm`, inside
* `createNodeMap`) is stricter: the declaration must account for every value.
* Presence is the right test, not well-formedness; a malformed declaration is
* refused there rather than quietly judged by a catalog rule the producer
* never invoked.
*/
function rejectUnprojectableWidgets(node, nodeType, wv, entry) {
	if (declaresWidgetForm(node)) return;
	if (typeof wv !== "object" || wv === null || Array.isArray(wv)) return;
	const names = Object.keys(wv);
	if (names.length === 0) return;
	const type = String(nodeType);
	if (!entry) throw new OpRejectedError("uncatalogued_widget_write", `add_node(${type}): named widgets_values for a class absent from the pinned catalog cannot be projected (schema §1.2 — projection is catalog-dependent by design)`);
	const order = widgetOrderForValues(entry, wv) ?? entry.widget_order;
	const owned = optionOwnedWidgets(entry);
	for (const name of names) if (!order.includes(name) && !owned.has(name)) throw new OpRejectedError("unknown_widget", `add_node(${type}): widget '${name}' is not in widget_order for ${type}; available: ${order.join(", ") || "(none — all inputs are links)"}`);
}
function requireAddNodeValid(op) {
	if (op.path !== void 0 && (!Array.isArray(op.path) || op.path.length === 0)) throw new OpRejectedError("malformed_op", "add_node: path must be a non-empty array when present");
	if (op.container_incarnation !== void 0 && (typeof op.container_incarnation !== "string" || op.container_incarnation.length === 0)) throw new OpRejectedError("malformed_op", "add_node: container_incarnation must be a non-empty string");
	if (op.node_incarnation !== void 0 && (typeof op.node_incarnation !== "string" || op.node_incarnation.length === 0)) throw new OpRejectedError("malformed_op", "add_node: node_incarnation must be a non-empty string");
	if (op.node_id === void 0 || typeof op.node !== "object" || op.node === null) throw new OpRejectedError("malformed_op", "add_node: missing node_id or node payload");
	if (op.node.id !== void 0 && String(op.node_id) !== String(op.node.id)) throw new OpRejectedError("malformed_op", `add_node: wire node_id '${String(op.node_id)}' does not match payload node.id '${String(op.node.id)}'`);
}
function createAddedNode(op, catalog) {
	const wv = op.node.widgets_values;
	const entry = catalogEntry(catalog, op.node.type);
	const order = declaresWidgetForm(op.node) ? void 0 : widgetOrderForValues(entry, wv);
	if (!declaresWidgetForm(op.node)) {
		if (!catalog && Array.isArray(wv) && wv.length > 0) throw new OpRejectedError("catalog_required", `add_node(${op.node.type}): positional widgets_values needs the pinned catalog widget_order to decompose into the name-keyed widgets map (schema §1.2)`);
		rejectUnprojectableWidgets(op.node, op.node.type, wv, entry);
	}
	try {
		return createNodeMap(op.node, order);
	} catch (err) {
		throw new OpRejectedError("invalid_node_payload", `add_node(${String(op.node.type)}): ${err instanceof Error ? err.message : String(err)}`);
	}
}
function applyAddNode(doc, op, catalog) {
	requireAddNodeValid(op);
	const route = op.path ? { path: op.path } : {};
	if (op.container_incarnation !== void 0) route.node_incarnation = op.container_incarnation;
	const interiorScope = op.path ? resolveInteriorGraphScope(doc, route, catalog, "add_node", true, true) : null;
	const nodes = interiorScope?.nodes ?? nodesMap(doc);
	const key = String(op.node_id);
	const stamps = stampsMap(doc);
	const targetKey = stampTargetKey(op);
	const prior = stamps.get(targetKey);
	const stamp = stampKey(op);
	if (prior != null && compareStampKeys(stamp, prior) <= 0) return "lww-dropped";
	const nodeMap = createAddedNode(op, catalog);
	clearObsoleteWidgetStamps(stamps, key, interiorScope ? String(interiorScope.definition.get("id") ?? "") : void 0);
	mset(nodeMap, NODE_INCARNATION_KEY, op.node_incarnation ?? "0");
	mset(nodes, key, nodeMap);
	mset(stamps, targetKey, stamp);
	if (interiorScope) {
		reconcileInteriorNodeLinkRefs(interiorScope, op.node_id, nodeMap);
		recordInteriorNodeOrder(interiorScope.definition, stamps, key, stamp);
	} else {
		reconcileNodeLinkRefs(doc, op.node_id, nodeMap);
		restoreDurableLinks(doc, op.node_id);
	}
	if (interiorScope) return "applied";
	const meta = metaMap(doc);
	const cur = meta.get("last_node_id");
	const curN = typeof cur === "number" ? cur : 0;
	const idN = numericId(op.node_id);
	if (idN !== void 0 && idN > curN) mset(meta, "last_node_id", idN);
	return "applied";
}
/**
* A winning re-add starts a new node lifetime. Remove only the old
* top-level-widget namespaces for that id; keeping them would be harmless for
* LWW but would make the logical stamp ledger depend on whether an old write
* arrived before or after the delete. The add is the deterministic convergence
* point, so both arrival orders retain the same current-life ledger.
*/
function clearObsoleteWidgetStamps(stamps, nodeKey, definitionId) {
	const interiorNodePath = definitionId === void 0 ? null : [definitionId, nodeKey];
	for (const targetKey of [...stamps.keys()]) {
		let target;
		try {
			target = JSON.parse(targetKey);
		} catch {
			continue;
		}
		if (!Array.isArray(target)) continue;
		const targetNode = target[1];
		const isTarget = interiorNodePath ? Array.isArray(targetNode) && targetNode.length === interiorNodePath.length && targetNode.every((segment, index) => String(segment) === interiorNodePath[index]) : targetNode === nodeKey;
		if (target[0] === "widget" && isTarget) mdel(stamps, targetKey);
	}
}
/**
* Reject a name-keyed widget write the pinned catalog cannot describe
* (comfy-cli `_widget_index` raises). Two rejections, and they are the SAME
* pair `add_node` applies via `rejectUnprojectableWidgets` — the two op kinds
* must agree about what a name-keyed widget write may say, or the stricter one
* merely relocates the poisoning to the laxer one (#13).
*
* - class absent from the pinned catalog → `uncatalogued_widget_write`. A
*   name-keyed write creates the `widgets` map that `project()` then cannot
*   turn back into positional values, so the write makes the WHOLE document
*   unprojectable on every later read. A class stored opaquely never reaches
*   here — `rejectIfOpaqueWidgets` runs first and owns that case (§1.2).
* - name absent from the class's `widget_order` → `unknown_widget`.
*   A known dotted prefix is insufficient: projection needs the exact name's
*   position, including for dynamic-combo sub-widgets.
*
* Skipped entirely when there is NO catalog: the host cannot then tell an
* unknown class from a known one, which is the same "reject rather than guess"
* boundary `applyAddNode` draws for a positional payload.
*/
function validateWidgetName(catalog, nodeType, widget, node, occurrence = 0) {
	const form = node ? storedWidgetFormOf(node) : null;
	if (form && node) {
		validateDeclaredWidgetName(catalog, nodeType, widget, occurrence, node, form);
		return;
	}
	if (!catalog) return;
	const entry = catalogEntry(catalog, nodeType);
	if (!entry) throw new OpRejectedError("uncatalogued_widget_write", `set_widget(${nodeType}): named widget write to a class absent from the pinned catalog cannot be projected (schema §1.2 — projection is catalog-dependent by design)`);
	const widgets = node?.get("widgets");
	const order = widgetOrderForWidgets(entry, widgets instanceof YMap ? widgets : void 0);
	if (widgetIndexOf(order, widget, occurrence) < 0 && !(occurrence === 0 && (optionOwnedWidgets(entry).has(widget) || isDynamicGroupField(entry, widget)))) throw new OpRejectedError("unknown_widget", `widget '${widget}' not found on ${nodeType}; available: ${order.join(", ") || "(none — all inputs are links)"}`);
}
function validateDeclaredWidgetName(catalog, nodeType, widget, occurrence, node, form) {
	if (form.shape === "array" && catalog === void 0) throw new OpRejectedError("catalog_required", `widget '${widget}' on ${nodeType} node ${String(node.get("id"))}: an array widgets_values_form requires the pinned catalog to determine whether the write changes a dynamic-combo order`);
	const entry = catalogEntry(catalog, nodeType);
	const catalogOwnsDynamicName = form.shape === "array" && occurrence === 0 && optionOwnedWidgets(entry).has(widget);
	if (formDeclares(form, widget, occurrence) || catalogOwnsDynamicName) return;
	throw new OpRejectedError("unknown_widget", `widget '${widget}'${occurrence === 0 ? "" : ` occurrence ${String(occurrence)}`} is neither declared by ${nodeType} node ${String(node.get("id"))}'s widgets_values_form nor owned by its pinned dynamic-combo catalog; declared: ${form.order.join(", ")}`);
}
/**
* Refuse a name-addressed widget write against a node whose `widgets_values`
* is stored opaquely (schema §1.2 — a class the pinned catalog does not
* describe, e.g. the frontend-only `Note`/`MarkdownNote`).
*
* REJECTED, not silently skipped, and deliberately: the opaque array has no
* name→position mapping, so the write cannot be expressed. Silently no-oping
* it is exactly the failure this whole change exists to kill — the writer is
* told "applied" while nothing changed. Delete-wins silence is justified
* because the target genuinely no longer exists; here the target exists and
* the op is unsatisfiable, which schema §3 pin 4 puts in the "reject loudly"
* bucket.
*
* Writing anyway would be worse than a lie: it would create a name-keyed
* `widgets` map alongside the opaque key, and `project()` would then throw for
* the unknown class on EVERY subsequent read — one bad op poisoning the whole
* document.
*/
function rejectIfOpaqueWidgets(node, widget) {
	const storage = widgetStorageOf(node);
	switch (storage) {
		case "named": return;
		case "self": return;
		case "opaque": {
			const type = String(node.get("type") ?? "");
			throw new OpRejectedError("opaque_widgets", `widget write '${widget}' on node ${String(node.get("id"))} (${type}): ${type} is absent from the pinned catalog, so its widgets_values is stored opaquely (schema §1.2) and is not name-addressable`);
		}
		default: return assertNever(storage, "applier.rejectIfOpaqueWidgets");
	}
}
/**
* The node's name-keyed `widgets` Y.Map, created on first write.
*
* `named`-storage path only — every caller runs `rejectIfOpaqueWidgets` first,
* which is where the storage-strategy decision is made and guarded.
*/
function widgetsOf(node) {
	let widgets = node.get("widgets");
	if (!(widgets instanceof YMap)) {
		widgets = new YMap();
		mset(node, "widgets", widgets);
	}
	return widgets;
}
/**
* Write one widget register and, for a self-described ARRAY form, refresh the
* realized order when the winning write targets a dynamic-combo selector.
*
* The producer's order is the stable anchor. It may contain the previous
* selection's catalog-owned children; `widgetOrderForProducerOrder` removes
* all such children before expanding the winning selector values, so arrival
* order cannot leave stale option slots in the form. Object/custom-serializer
* forms stay closed and are never reshaped by catalog metadata.
*/
function writeWidgetValue(node, catalog, widget, occurrence, value) {
	const widgets = widgetsOf(node);
	const key = widgetStorageKey(widget, occurrence);
	const stored = structuredClone(value);
	const form = storedWidgetFormOf(node);
	const entry = form?.shape === "array" ? catalogEntry(catalog, String(node.get("type") ?? "")) : void 0;
	const order = form && entry?.dynamic_combos && Object.hasOwn(entry.dynamic_combos, widget) ? widgetOrderForProducerOrder(entry, form.order, widgets, {
		key,
		value: stored
	}) : void 0;
	mset(widgets, key, stored);
	if (!form || !order) return;
	if (order.length === form.order.length && order.every((name, index) => name === form.order[index])) return;
	mset(node, WIDGET_FORM_KEY, {
		...structuredClone(form),
		order: [...order]
	});
}
/**
* Is `(name, occurrence)` the FINAL occurrence of `name` in the node's current
* widget layout? Amendment A23's whole condition, because
* `widgets_values_named` is keyed by name alone and a serializer writing it in
* widget order therefore leaves the LAST same-named widget's value in it.
*
* The layout is read AFTER the write, exactly as projection will read it, so a
* dynamic-combo selector that changed the order cannot make the two disagree.
*
* Answers `false` whenever the layout cannot be resolved — no catalog, an
* uncatalogued class, or a legal write to an unselected option's sub-widget
* (`validateWidgetName`'s carve-out), none of which have a projected position
* to be the final occurrence of. Conservative on purpose: a node whose layout
* this package cannot resolve is one `project()` cannot turn back into
* positional values either, so there is no coherent read to break, and a guess
* here would overwrite the final occurrence's value with an earlier one's.
*/
function isFinalWidgetOccurrence(node, catalog, name, occurrence) {
	const form = storedWidgetFormOf(node);
	if (form) return formFinalOccurrence(form, name, occurrence);
	if (!catalog) return false;
	const entry = catalogEntry(catalog, String(node.get("type") ?? ""));
	if (!entry) return false;
	if (occurrence === 0 && isDynamicGroupField(entry, name)) return true;
	const widgets = node.get("widgets");
	const order = widgetOrderForWidgets(entry, widgets instanceof YMap ? widgets : void 0);
	return widgetIndexOf(order, name, occurrence) >= 0 && widgetIndexOf(order, name, occurrence + 1) < 0;
}
/**
* Keep the frontend's name-keyed `widgets_values_named` passthrough register
* coherent with the write (Amendment A23).
*
* A22 maintained `widgets_values_ordered` and left this sibling register
* holding the PRE-OP value, so a consumer reading values back by name restored
* what the write replaced and reverted it. Both registers are ordinary
* passthrough node fields — `project()` emits them verbatim — so the applier
* has to maintain them or they go stale.
*
* Three gates. The first two mirror `updateOrderedWidgetValue`'s "update, never
* invent": the register must already be stored as a name-keyed object, and it
* must already carry this name. A register that does not hold the name is not
* stale for it, and inventing an entry would publish a value the producer
* deliberately omitted — including reshaping a foreign producer's array into an
* object, which `Object.hasOwn(["x"], "0")` would otherwise allow.
*
* The third gate is {@link isFinalWidgetOccurrence}: one name-keyed slot cannot
* hold two values, and the slot belongs to the FINAL occurrence, so an earlier
* occurrence's write must leave it alone. Writing it there would replace the
* final occurrence's value with an earlier one's — turning a stale read into a
* corrupt one.
*
* The replacement is built by spread with a COMPUTED key rather than by
* assignment, which DEFINES an own data property instead of going through a
* setter. Measured and stated precisely, because it is easy to overclaim: with
* the name gate above in place the two forms are equivalent today — a register
* that owns `__proto__` as a data property shadows
* `Object.prototype`'s accessor, so `next["__proto__"] = v` would hit the own
* property and not the setter (a hand mutation swapping the forms kills no
* test, by design rather than for want of coverage). The computed key is here
* so that the prototype-pollution hazard does not reappear if the name gate is
* ever relaxed to invent entries.
*/
function updateNamedWidgetValue(node, catalog, name, occurrence, value) {
	const stored = node.get("widgets_values_named");
	if (typeof stored !== "object" || stored === null || Array.isArray(stored)) return;
	if (!Object.hasOwn(stored, name)) return;
	if (!isFinalWidgetOccurrence(node, catalog, name, occurrence)) return;
	mset(node, "widgets_values_named", {
		...structuredClone(stored),
		[name]: structuredClone(value)
	});
}
/** Keep the frontend's duplicate-only lossless serialization field coherent. */
function updateOrderedWidgetValue(node, name, occurrence, value) {
	const stored = node.get("widgets_values_ordered");
	if (!Array.isArray(stored)) return;
	const index = stored.findIndex((entry) => typeof entry === "object" && entry !== null && !Array.isArray(entry) && entry["name"] === name && entry["occurrence"] === occurrence);
	if (index < 0) return;
	const next = structuredClone(stored);
	next[index] = {
		...next[index],
		value: structuredClone(value)
	};
	mset(node, "widgets_values_ordered", next);
}
/**
* Is this an INTERIOR (subgraph-scoped) write? The predicate is the runtime
* half of the {@link SetWidgetOp} union split (issue #17): the type says a
* non-empty `path` comes with an `inner_widget`, and this says what the
* applier does when a wire op disagrees.
*
* A non-empty `path` alone selects the interior branch — `inner_widget` is
* then validated separately and its absence is `malformed_op`, exactly as
* before. The narrowing is a convenience for this repo; the check that
* follows it is the guarantee.
*/
function isInteriorWrite(op) {
	return Array.isArray(op.path) && op.path.length > 0;
}
/**
* A widget value has to survive TWO gates before it may be written, and both
* used to be evaluated as arguments to `mset` — after `widgetsOf` may have
* created the widgets map, and after an autogrow may have appended its slot.
*
*  1. `structuredClone` throws `DataCloneError` on values JSON never carries
*     (functions, symbols). It does NOT throw on a reference cycle — it
*     faithfully reproduces one — which is why gate 2 has to look for it.
*  2. {@link mapValueRefusal}: yjs stores only a fixed set of shapes and
*     throws `Unexpected content type` on the rest (`Map`, `Set`, `RegExp`,
*     `Error` and `ArrayBuffer` clone happily on their way to that throw, so
*     gate 1 alone let them reach the document); a reference cycle is accepted
*     by yjs and bricks every later `encodeStateAsUpdate` (#14); and a `Date`
*     or an oversized `BigInt` is accepted and then does not come back off the
*     wire.
*
* Checking both up front keeps a rejected op byte-identical (D4) for
* in-process callers as well as for ops that arrived as JSON. The gate runs on
* the CLONE, because `structuredClone` is what normalizes a class instance or a
* prototype-less object into a storable, faithfully encodable plain object.
*/
function assertWritableValue(value, what) {
	let cloned;
	try {
		cloned = structuredClone(value);
	} catch {
		throw new OpRejectedError("malformed_op", `${what}: value is not structured-cloneable`);
	}
	const refusal = mapValueRefusal(cloned);
	if (refusal !== null) throw new OpRejectedError("malformed_op", `${what}: ${refusal}`);
}
/**
* The validated, op-only reading of a promoted host write's `promoted` payload
* (Amendment A15), or `null` when the op is not one. Every check here reads
* NOTHING BUT THE OP, so it runs above the LWW gate and above the delete-wins
* return and cannot resolve differently on two replicas (A6).
*
* The payload shape is comfy-cli's (`_set_widget_impl`, PR #815): a
* non-negative integer `value_index`, an optional non-empty `instance_path`
* (defaulting to `[String(node_id)]`, and REQUIRED to spell the node
* `node_id` names — joined with `/` — so the register and the mutated node
* cannot diverge), and `host_widgets_values` — the FULL materialized array —
* which must be an array covering `value_index`, because it is what a stored
* array shorter than the index is extended FROM.
*/
function promotedHostWrite(op) {
	const promoted = op.promoted;
	if (promoted == null) return null;
	if (typeof promoted !== "object" || Array.isArray(promoted)) throw new OpRejectedError("malformed_op", "set_widget: promoted must be an object");
	const { value_index, instance_path, host_widgets_values } = promoted;
	if (!Number.isInteger(value_index) || value_index < 0) throw new OpRejectedError("malformed_op", `set_widget: promoted.value_index must be a non-negative integer, got ${String(value_index)}`);
	if (!Array.isArray(host_widgets_values)) throw new OpRejectedError("malformed_op", "set_widget: promoted.host_widgets_values must be an array");
	if (host_widgets_values.length <= value_index) throw new OpRejectedError("malformed_op", `set_widget: promoted.host_widgets_values has ${host_widgets_values.length} entries and does not cover value_index ${String(value_index)}`);
	if (instance_path !== void 0 && (!Array.isArray(instance_path) || instance_path.length === 0)) throw new OpRejectedError("malformed_op", "set_widget: promoted.instance_path must be a non-empty array when present");
	assertWritableValue(host_widgets_values, "set_widget: promoted.host_widgets_values");
	const instancePath = instance_path?.map(String) ?? [String(op.node_id)];
	if (instancePath.join("/") !== String(op.node_id)) throw new OpRejectedError("malformed_op", `set_widget: promoted.instance_path [${instancePath.join(", ")}] does not name node_id ${String(op.node_id)} (expected node_id "${instancePath.join("/")}")`);
	return {
		valueIndex: value_index,
		instancePath,
		hostValues: host_widgets_values
	};
}
/**
* Decide whether a promoted host write is a POSITIONAL write into the opaque
* array or falls back to the ordinary NAMED path. Reads the node and the
* catalogue, so it sits below the delete-wins return (§2.5 item 6's class).
*
* - opaque storage → positional. The document already decided this node is
*   not name-addressable; no catalogue is needed to honour that.
* - a class the catalogue DESCRIBES → named. comfy-cli never mints a host write
*   for such a node (a subgraph instance's `type` is a definition UUID), but
*   the behaviour is defined rather than left to fall through: the write is
*   exactly a top-level named `set_widget`.
* - no catalogue at all → `catalog_required`. The same "reject rather than
*   guess" boundary `applyAddNode` draws: without a catalogue the host cannot
*   tell a subgraph instance from an unseen class, and converting a real
*   class's storage to opaque would be a silent layout change for that node.
* - the class is absent from the catalogue and the node already holds NAMED
*   values → `uncatalogued_widget_write`. That document is unprojectable with
*   this catalogue (KA-12 catalog drift); an opaque array laid over the named
*   map would shadow it and heal the symptom silently.
* - otherwise → positional, converting an empty named map into opaque storage
*   on first write (the instance was minted with `widgets_values: []`).
*/
function hostWriteStorage(node, catalog) {
	const storage = widgetStorageOf(node);
	switch (storage) {
		case "opaque": return "positional";
		case "self": return "named";
		case "named": {
			const type = String(node.get("type") ?? "");
			if (catalogEntry(catalog, type)) return "named";
			if (!catalog) throw new OpRejectedError("catalog_required", `set_widget(${type}): a promoted host write needs the pinned catalog to tell a subgraph instance from an unseen class (schema Amendment A15)`);
			const widgets = node.get("widgets");
			if (widgets instanceof YMap && widgets.size > 0) throw new OpRejectedError("uncatalogued_widget_write", `set_widget(${type}): node ${String(node.get("id"))} holds named widget values for a class absent from the pinned catalog; a positional host write cannot be laid over them (schema §1.2 / Amendment A15)`);
			return "positional";
		}
		default: return assertNever(storage, "applier.hostWriteStorage");
	}
}
/**
* A promoted host write carries TWO addresses for one target — the widget
* NAME and `promoted.value_index` — and on a self-described node (A24) both
* must resolve to the current form. Refuse a missing name or a disagreement
* rather than silently preferring one. An unselected dynamic child remains a
* legal name-addressed write, but it has no current positional host address
* and therefore cannot be a promoted write until selection exposes it.
*
* This is the rule `promotedHostWrite` already applies one field over, where
* `promoted.instance_path` must join to `node_id`: a payload naming a
* destination two ways must name the same one, or the op is `malformed_op`.
* Preferring the name would apply a write whose author believed it was editing
* a different slot — acknowledged, and wrong, which is strictly worse than
* refused.
*
* Nothing to check when the node is not self-described: the A15 path then owns
* the index and the name is not positionally resolvable at all.
*
* The verdict reads the NODE, so it sits below the delete-wins return and
* joins the documented arrival-order-dependent rejection class (A6 /
* `EXCEPTIONS.md` KA-4) rather than being hoisted — exactly like
* `validateWidgetName`, whose verdict it accompanies.
*/
function requirePromotedFormAgreement(node, widget, occurrence, valueIndex) {
	const form = storedWidgetFormOf(node);
	if (!form) return;
	const declared = formIndexOf(form, widget, occurrence);
	if (declared === valueIndex) return;
	const at = occurrence === 0 ? "" : ` occurrence ${String(occurrence)}`;
	const position = declared < 0 ? "has no position in its current widgets_values_form" : `is at ${String(declared)} in its current widgets_values_form`;
	throw new OpRejectedError("malformed_op", `set_widget: promoted.value_index ${String(valueIndex)} cannot address widget '${widget}'${at}, which ${position} on node ${String(node.get("id"))}`);
}
/**
* The promoted HOST write (Amendment A15): `widgets_values[value_index] =
* value` on the instance, stored as ONE whole-value opaque array (Amendment
* A2 — never merged element-wise, so §1.2's positional corruption cannot
* arise; two writes to different indexes each read-modify-write the whole
* array and commute). Entries the document already holds win; a stored array
* shorter than the index is extended from `host_widgets_values`, comfy-cli's
* materialization, so the array stays aligned with the definition's inputs.
* `project()` hands the array back verbatim.
*/
function applyPromotedHostWrite(doc, op, promoted, stamps, targetKey, key, catalog) {
	const resolution = resolveInteriorNode(doc, promoted.instancePath, catalog, op.node_incarnation ?? "0", false);
	if (resolution === null) return "no-op";
	const target = resolution.node;
	const storage = hostWriteStorage(target, catalog);
	switch (storage) {
		case "named":
			{
				const occurrence = op.widget_occurrence ?? 0;
				requirePromotedFormAgreement(target, op.widget, occurrence, promoted.valueIndex);
				validateWidgetName(catalog, String(target.get("type") ?? ""), op.widget, target, occurrence);
				validateDynamicGroupValue(target, catalog, op.widget, occurrence, op.value);
				writeWidgetValue(target, catalog, op.widget, occurrence, op.value);
				updateOrderedWidgetValue(target, op.widget, occurrence, op.value);
				updateNamedWidgetValue(target, catalog, op.widget, occurrence, op.value);
			}
			mset(stamps, targetKey, key);
			return "applied";
		case "positional": {
			const current = target.get(OPAQUE_WIDGETS_KEY);
			const next = Array.isArray(current) ? structuredClone(current) : [];
			if (next.length <= promoted.valueIndex) for (let i = next.length; i < promoted.hostValues.length; i++) next.push(structuredClone(promoted.hostValues[i]));
			next[promoted.valueIndex] = structuredClone(op.value);
			const widgets = target.get("widgets");
			if (widgets instanceof YMap && widgets.size === 0) mdel(target, "widgets");
			mset(target, OPAQUE_WIDGETS_KEY, next);
			mset(stamps, targetKey, key);
			return "applied";
		}
		default: return assertNever(storage, "applier.applyPromotedHostWrite");
	}
}
function validateWidgetOp(op) {
	const interior = isInteriorWrite(op) ? op : null;
	if (interior !== null && typeof interior.inner_widget !== "string") throw new OpRejectedError("malformed_op", "set_widget: interior write without inner_widget");
	if (interior === null && typeof op.widget !== "string") throw new OpRejectedError("malformed_op", "set_widget: missing widget name");
	if (op.node_incarnation !== void 0 && (typeof op.node_incarnation !== "string" || op.node_incarnation.length === 0)) throw new OpRejectedError("malformed_op", "set_widget: node_incarnation must be a non-empty string");
	if (op.widget_occurrence !== void 0 && (!Number.isInteger(op.widget_occurrence) || op.widget_occurrence < 0)) throw new OpRejectedError("malformed_op", "set_widget: widget_occurrence must be a non-negative integer");
	assertWritableValue(op.value, "set_widget");
	const promoted = promotedHostWrite(op);
	if (promoted !== null && interior !== null) throw new OpRejectedError("malformed_op", "set_widget: a promoted host write carries no interior path");
	return {
		interior,
		promoted
	};
}
function validateDynamicGroupValue(node, catalog, widget, occurrence, value) {
	const entry = catalogEntry(catalog, String(node.get("type") ?? ""));
	const refusal = groupCountRefusal(entry, widget, value);
	if (refusal) throw new DynamicGroupCountError(refusal);
	if (groupOf(entry, widget) && storedWidgetFormOf(node)) {
		const widgets = node.get("widgets");
		if (widgets instanceof YMap && widgets.get(widgetStorageKey(widget, occurrence)) !== value) throw new OpRejectedError("dynamic_group_form_mismatch", "row count changes require an updated widgets_values_form declaration");
	}
}
function applySetWidget(doc, op, catalog) {
	const { interior, promoted } = validateWidgetOp(op);
	const interiorResolution = interior === null ? null : resolveInteriorNode(doc, interior.path.map(String), catalog, op.node_incarnation ?? "0");
	if (interior !== null && interiorResolution === null) return "no-op";
	const stamps = stampsMap(doc);
	const targetKey = interiorResolution === null ? stampTargetKey(op) : JSON.stringify([
		"widget",
		interiorResolution.canonicalPath,
		op.node_incarnation ?? "0",
		interior.inner_widget,
		...(op.widget_occurrence ?? 0) === 0 ? [] : [op.widget_occurrence]
	]);
	const prior = stamps.get(targetKey);
	const key = stampKey(op);
	if (prior != null && compareStampKeys(key, prior) <= 0) return "lww-dropped";
	if (promoted !== null) return applyPromotedHostWrite(doc, op, promoted, stamps, targetKey, key, catalog);
	function applyInteriorWidget(target, interior) {
		if (nodeIncarnation(target) !== (op.node_incarnation ?? "0")) return "no-op";
		const nodeType = String(target.get("type") ?? "");
		const widget = interior.inner_widget;
		rejectIfOpaqueWidgets(target, widget);
		const occurrence = op.widget_occurrence ?? 0;
		validateWidgetName(catalog, nodeType, widget, target, occurrence);
		validateDynamicGroupValue(target, catalog, widget, occurrence, op.value);
		const entry = catalogEntry(catalog, nodeType);
		if (entry && !storedWidgetFormOf(target)) {
			const current = target.get("widgets");
			const stored = current instanceof YMap ? current : void 0;
			const layout = widgetLayoutForWidgets(entry, stored);
			const idx = widgetIndexOf(layout.order, widget, occurrence);
			if (idx >= Math.max(projectedWidgetsLength(target, layout.order), projectedLength(layout, stored))) throw new OpRejectedError("widget_out_of_range", `widget index ${idx} out of range for ${nodeType} (interior writes never pad)`);
		}
		writeWidgetValue(target, catalog, widget, occurrence, op.value);
		updateOrderedWidgetValue(target, widget, occurrence, op.value);
		updateNamedWidgetValue(target, catalog, widget, occurrence, op.value);
		mset(stamps, targetKey, key);
		return "applied";
	}
	if (interior !== null) return applyInteriorWidget(interiorResolution.node, interior);
	const node = nodesMap(doc).get(String(op.node_id));
	if (!node) return "no-op";
	if (nodeIncarnation(node) !== (op.node_incarnation ?? "0")) return "no-op";
	rejectIfOpaqueWidgets(node, op.widget);
	const occurrence = op.widget_occurrence ?? 0;
	validateWidgetName(catalog, String(node.get("type") ?? ""), op.widget, node, occurrence);
	validateDynamicGroupValue(node, catalog, op.widget, occurrence, op.value);
	writeWidgetValue(node, catalog, op.widget, occurrence, op.value);
	updateOrderedWidgetValue(node, op.widget, occurrence, op.value);
	updateNamedWidgetValue(node, catalog, op.widget, occurrence, op.value);
	mset(stamps, targetKey, key);
	return "applied";
}
/** The node's current projected widgets_values length: 1 + highest widget_order index present in the name-keyed map. `named`-storage path only (see `widgetsOf`). */
function projectedWidgetsLength(node, order) {
	const widgets = node.get("widgets");
	if (!(widgets instanceof YMap)) return 0;
	let max = -1;
	widgets.forEach((_v, name) => {
		const i = order.indexOf(name);
		if (i > max) max = i;
	});
	return max + 1;
}
function interiorRouteKey(instanceId, incarnation) {
	return JSON.stringify([
		INTERIOR_ROUTE_TAG,
		instanceId,
		incarnation
	]);
}
function resolveInteriorNode(doc, path, catalog, incarnation = "0", allowRetainedRoute = true) {
	const head = nodesMap(doc).get(path[0]);
	function resolveMissingHead() {
		const directDefinition = resolveDefinition(doc, path[0]);
		const retainedDefinitionId = allowRetainedRoute ? stampsMap(doc).get(interiorRouteKey(path[0], incarnation)) : void 0;
		let definition = null;
		if (directDefinition && String(directDefinition.get("id")) === path[0]) definition = directDefinition;
		else if (typeof retainedDefinitionId === "string") definition = resolveDefinition(doc, retainedDefinitionId);
		if (!definition) return null;
		const definitionId = String(definition.get("id"));
		const instances = countDefinitionInstances(doc, definitionId, catalog) + (typeof retainedDefinitionId === "string" ? 1 : 0);
		if (instances > 1) throw new OpRejectedError("shared_definition_unforked", `definition ${definitionId} is instantiated ${instances} times; interior writes to shared definitions are rejected until forking is specced (schema §5.3)`);
		const innerNodes = definition.get("nodes");
		const inner = innerNodes instanceof YMap ? innerNodes.get(path[1]) : void 0;
		if (!(inner instanceof YMap)) throw new OpRejectedError("interior_node_not_found", `interior node ${path[1]} not found in subgraph ${path[0]}`);
		const canonicalPath = [definitionId, path[1]];
		if (path.length === 2) return {
			node: inner,
			canonicalPath
		};
		return resolveInteriorDescendants(doc, inner, path.slice(2), canonicalPath, catalog);
	}
	if (!head) return resolveMissingHead();
	const definition = resolveDefinition(doc, String(head.get("type") ?? ""));
	const canonicalPath = definition === null ? [path[0]] : [String(definition.get("id") ?? head.get("type"))];
	if (path.length === 1) return {
		node: head,
		canonicalPath
	};
	return resolveInteriorDescendants(doc, head, path.slice(1), canonicalPath, catalog);
}
function resolveInteriorDescendants(doc, head, path, canonicalPath, catalog) {
	let cur = head;
	for (const seg of path) {
		const curType = String(cur.get("type") ?? "");
		const def = resolveDefinition(doc, curType);
		if (!def) throw new OpRejectedError("not_a_subgraph", `node ${String(cur.get("id"))} is not a subgraph; cannot descend to '${seg}'`);
		const defId = String(def.get("id") ?? curType);
		const instances = countDefinitionInstances(doc, defId, catalog);
		if (instances > 1) throw new OpRejectedError("shared_definition_unforked", `definition ${defId} is instantiated ${instances} times; interior writes to shared definitions are rejected until forking is specced (schema §5.3)`);
		const innerNodes = def.get("nodes");
		const inner = innerNodes instanceof YMap ? innerNodes.get(seg) : void 0;
		if (!(inner instanceof YMap)) throw new OpRejectedError("interior_node_not_found", `interior node ${seg} not found in subgraph ${defId}`);
		cur = inner;
		canonicalPath.splice(0, canonicalPath.length, defId, seg);
	}
	return {
		node: cur,
		canonicalPath
	};
}
/**
* `from_slot` validation splits in two, and the split is LOAD-BEARING for
* convergence (KA-4, schema Amendment A6). Read both halves together.
*
* THIS half is OP-ONLY: it reads nothing but the op, so every replica reaches
* the same verdict no matter what else it has already applied. It therefore
* runs UNCONDITIONALLY, before the register claim and before the source is
* looked up — including when the source node is already gone.
*
* Folding it into {@link requireOutputSlot} (which is reachable only when the
* source still exists) made rejection depend on document state: a replica that
* had already applied `delete_node(from_node)` could not see the malformation,
* accepted the op and retired the incumbent link, while a replica that had not
* rejected it and kept the link. Same op-set, two arrival orders, two
* documents. Measured on `-1`, `0.5` and `NaN`; the valid-slot control
* converged, which is what made it a real divergence rather than a probe
* artifact.
*/
function requireOutputSlotDomain(op) {
	if (!Number.isInteger(op.from_slot) || op.from_slot < 0) throw new OpRejectedError("output_slot_missing", `connect: output slot ${String(op.from_slot)} not found on node ${String(op.from_node)}`);
}
/**
* The source node's `outputs` array, with the STATE-DEPENDENT half of
* `from_slot` validated before any mutation: in range, and addressing a real
* slot record. Both facts are properties of the source node, so this is
* reachable only while the source exists.
*
* `from_slot >= outs.length` alone let `-1`, `0.5` and `NaN` through; each then
* reached `outs.get(from_slot)` returning `undefined` and threw a raw
* `TypeError` — reported as the generic `apply_failed` — only AFTER the link
* tuple and the input slot had been written, and with `__applied` unwritten so
* a retry re-mutated (issue #10). That domain is now {@link
* requireOutputSlotDomain}'s, and it runs whether or not the source survives.
*
* What remains here CANNOT be made order-independent: "is 5 in range" is
* unanswerable once the source is deleted. Schema Amendment A6 records that
* residual and narrows §2.5's convergence claim to match it, rather than
* leaving the doc asserting a property the applier does not have.
*/
function requireOutputSlot(src, op) {
	const outs = src.get("outputs");
	if (!(outs instanceof YArray) || op.from_slot >= outs.length || !(outs.get(op.from_slot) instanceof YMap)) throw new OpRejectedError("output_slot_missing", `connect: output slot ${String(op.from_slot)} not found on node ${String(op.from_node)}`);
	return outs;
}
/**
* Every `connect` precondition THIS APPLIER ENFORCES that depends on the OP
* ALONE.
*
* Read BOTH qualifiers literally: "this applier enforces", and "`connect`".
*
* SCOPE. This is `applyConnect`'s op-only set. It is not a general property of
* the applier, and the surrounding prose is scoped to `connect`'s delete-wins
* returns for that reason. `applyAddNode` formerly had the same shape behind
* structural idempotency. Amendment A7's node-presence stamp gate closes that
* case: the same winning payload reaches validation in both arrival orders.
*
* It is a statement about WHERE the existing checks run, not a claim that every
* op-only PROPERTY is checked. Amendment A14 adds `link_type`'s shape check
* here without imposing catalogue membership validation.
*
* `link_id` WAS in that list until #59 added its write-site check, now expressed
* by A10's `arrayItemRefusal`/`mapValueRefusal` encodability predicates. That
* check reads nothing but the op, yet a `connect` it rejects STILL resolves
* differently by arrival order, because it sits below the destination
* delete-wins return — measured. It is the cleanest demonstration that this
* function is about POSITION, not about what a check reads: moving that check
* into here would close it. Until then it is disclosed and ENUMERATED
* (hole 4 above) rather than fixed in passing. It belongs with #61/#68/#71.
*
* Runs before the applier reads the document at all, so two replicas in
* different states cannot disagree about whether the op is well formed. That
* matters as much for the DESTINATION as for the source: `if (!dst) return` is
* a delete-wins no-op that CONSUMES the `op_id`, so a malformed op evaluated
* below it would be "applied" on a replica that had seen the delete and
* "rejected" on one that had not — and under §4 abort-remainder that is a
* projection divergence, not merely an `__applied` difference, because the
* rejection also discards the rest of the batch on only one side.
*
* Checks that need `dst` or `src` (opaque-widget storage, the catalogue
* lookup, slot ranges) are NOT op-only and deliberately stay below; schema
* §2.5 items 4-8 carve out what that costs.
*/
function requireOpOnlyValid(op) {
	requireOutputSlotDomain(op);
	if (op.path !== void 0) {
		if (!Array.isArray(op.path) || op.path.length === 0) throw new OpRejectedError("malformed_op", "connect: path must be a non-empty array when present");
		if (op.grow != null) throw new OpRejectedError("malformed_op", "connect: interior autogrow is not supported");
	}
	if (op.node_incarnation !== void 0 && (typeof op.node_incarnation !== "string" || op.node_incarnation.length === 0)) throw new OpRejectedError("malformed_op", "connect: node_incarnation must be a non-empty string");
	if (typeof op.link_type !== "string") throw new OpRejectedError("malformed_op", "connect: link_type must be a string");
	validateGrowPayload(op);
	stampKey(op);
	if (op.grow == null) {
		if (typeof op.to_slot !== "number") throw new OpRejectedError("malformed_op", "connect: to_slot must be a number unless grow is present");
		if (!Number.isInteger(op.to_slot) || op.to_slot < 0) throw new OpRejectedError("input_slot_missing", `connect: input slot ${String(op.to_slot)} not found on node ${String(op.to_node)}`);
	}
}
function validateGrowPayload(op) {
	if (op.grow?.inputcount != null) {
		if (typeof op.grow.inputcount.widget !== "string") throw new OpRejectedError("malformed_op", "connect: grow.inputcount needs a widget name");
		assertWritableValue(op.grow.inputcount.value, "connect: grow.inputcount");
	}
	if (op.grow != null && (typeof op.grow.name !== "string" || typeof op.grow.type !== "string")) throw new OpRejectedError("malformed_op", "connect: grow payload needs name and type");
}
function resolveVisibleInteriorHost(doc, nodeKey, routeIncarnation, requireMatchingIncarnation) {
	const host = nodesMap(doc).get(nodeKey);
	if (!(host instanceof YMap)) return void 0;
	if (requireMatchingIncarnation && nodeIncarnation(host) !== routeIncarnation) return void 0;
	return host;
}
/** Resolve the definition owned by an instance route for an interior graph edit. */
function resolveInteriorGraphScope(doc, op, catalog, operation = "connect", rejectMissingHead = false, requireMatchingHeadIncarnation = false) {
	if (!op.path || op.path.length === 0) return null;
	const path = op.path.map(String);
	const routeIncarnation = op.node_incarnation ?? "0";
	let host = resolveVisibleInteriorHost(doc, path[0], routeIncarnation, requireMatchingHeadIncarnation);
	if (!(host instanceof YMap)) {
		const retainedDefinitionId = stampsMap(doc).get(interiorRouteKey(path[0], routeIncarnation));
		if (typeof retainedDefinitionId !== "string") return missingInteriorHead(operation, path[0], rejectMissingHead);
		const retainedDefinition = resolveDefinition(doc, retainedDefinitionId);
		if (!retainedDefinition) return missingInteriorHead(operation, path[0], rejectMissingHead);
		const retainedId = String(retainedDefinition.get("id") ?? retainedDefinitionId);
		rejectSharedInteriorDefinition(retainedId, countDefinitionInstances(doc, retainedId, catalog) + 1);
		if (path.length === 1) return interiorConnectScope(retainedDefinition, retainedId);
		const retainedNodes = retainedDefinition.get("nodes");
		host = retainedNodes instanceof YMap ? retainedNodes.get(path[1]) : void 0;
		if (!(host instanceof YMap)) throw new OpRejectedError("interior_node_not_found", `interior node ${path[1]} not found in subgraph ${retainedId}`);
		path.splice(0, 2);
	} else path.shift();
	for (const segment of path) host = descendInteriorHost(doc, host, segment, catalog);
	const hostType = String(host.get("type") ?? "");
	const definition = resolveDefinition(doc, hostType);
	if (!definition) throw new OpRejectedError("not_a_subgraph", `node ${String(host.get("id"))} is not a subgraph; cannot connect inside it`);
	const definitionId = String(definition.get("id") ?? hostType);
	rejectSharedInteriorDefinition(definitionId, countDefinitionInstances(doc, definitionId, catalog));
	return interiorConnectScope(definition, definitionId);
}
function missingInteriorHead(operation, head, reject) {
	if (!reject) return null;
	throw new OpRejectedError("interior_container_not_found", `${operation}: interior container ${head} not found`);
}
function descendInteriorHost(doc, host, segment, catalog) {
	const ownerType = String(host.get("type") ?? "");
	const owner = resolveDefinition(doc, ownerType);
	if (!owner) throw new OpRejectedError("not_a_subgraph", `node ${String(host.get("id"))} is not a subgraph; cannot descend to '${segment}'`);
	const ownerId = String(owner.get("id") ?? ownerType);
	rejectSharedInteriorDefinition(ownerId, countDefinitionInstances(doc, ownerId, catalog));
	const innerNodes = owner.get("nodes");
	const inner = innerNodes instanceof YMap ? innerNodes.get(segment) : void 0;
	if (!(inner instanceof YMap)) throw new OpRejectedError("interior_node_not_found", `interior node ${segment} not found in subgraph ${ownerId}`);
	return inner;
}
function rejectSharedInteriorDefinition(definitionId, instances) {
	if (instances <= 1) return;
	throw new OpRejectedError("shared_definition_unforked", `definition ${definitionId} is instantiated ${instances} times; interior writes to shared definitions are rejected until forking is specced (schema §5.3)`);
}
function interiorConnectScope(definition, definitionId) {
	const nodes = definition.get("nodes");
	const links = definition.get("links");
	if (!(nodes instanceof YMap) || !(links instanceof YMap)) throw new OpRejectedError("malformed_op", `subgraph definition ${definitionId} has malformed graph storage`);
	return {
		nodes,
		links,
		definition
	};
}
function applyInteriorConnect(doc, op, scope) {
	const linkRefusal = arrayItemRefusal(op.link_id) ?? mapValueRefusal(op.link_id);
	if (linkRefusal !== null) throw new OpRejectedError("malformed_op", `connect: link_id: ${linkRefusal}`);
	const src = scope.nodes.get(String(op.from_node));
	const dst = scope.nodes.get(String(op.to_node));
	if (!dst) return "no-op";
	const sourceOutputs = src ? requireOutputSlot(src, op) : null;
	const toIdx = op.to_slot;
	const inputs = dst.get("inputs");
	if (!(inputs instanceof YArray) || toIdx >= inputs.length) throw new OpRejectedError("input_slot_missing", `connect: input slot ${String(toIdx)} not found on node ${String(op.to_node)}`);
	const input = inputs.get(toIdx);
	if (!(input instanceof YMap)) throw new OpRejectedError("input_slot_missing", `connect: input slot ${toIdx} is not a slot record`);
	if (!claimLinkIdentity(doc, op, scope)) return "lww-dropped";
	const stamps = stampsMap(doc);
	const targetKey = stampTargetKey(op);
	const prior = stamps.get(targetKey);
	const key = stampKey(op);
	if (prior != null && compareStampKeys(key, prior) <= 0) return "lww-dropped";
	mset(stamps, targetKey, key);
	const previous = input.get("link");
	if (previous != null && previous !== op.link_id) removeLinkInScope(scope, previous);
	if (!src || !sourceOutputs) return "no-op";
	const linkKey = String(op.link_id);
	if (!scope.links.has(linkKey)) mset(scope.links, linkKey, {
		id: op.link_id,
		origin_id: op.from_node,
		origin_slot: op.from_slot,
		target_id: op.to_node,
		target_slot: toIdx,
		type: op.link_type
	});
	recordInteriorLinkOrder(scope.definition, stamps, linkKey, key);
	mset(input, "link", op.link_id);
	const output = sourceOutputs.get(op.from_slot);
	let outputLinks = output.get("links");
	if (!(outputLinks instanceof YArray)) {
		outputLinks = new YArray();
		mset(output, "links", outputLinks);
	}
	if (!outputLinks.toArray().includes(op.link_id)) apush(outputLinks, op.link_id);
	return "applied";
}
function recordInteriorLinkOrder(definition, stamps, linkKey, key) {
	const linkOrder = definition.get("link_order");
	const orderedIds = Array.isArray(linkOrder) ? [...linkOrder] : [];
	const definitionId = String(definition.get("id") ?? "");
	const orderStampKey = (candidate) => JSON.stringify([
		"interior_link_order",
		definitionId,
		candidate
	]);
	const additions = Object.create(null);
	for (const candidate of orderedIds.map(String)) {
		const addedStamp = stamps.get(orderStampKey(candidate));
		if (Array.isArray(addedStamp)) additions[candidate] = addedStamp;
	}
	const wasAdded = Object.hasOwn(additions, linkKey);
	const wasPresent = orderedIds.some((candidate) => String(candidate) === linkKey);
	const nextOrder = addInteriorLinkOrder(orderedIds, linkKey, key, additions);
	if (!wasPresent || wasAdded) mset(stamps, orderStampKey(linkKey), key);
	if (nextOrder.some((candidate, index) => candidate !== orderedIds[index]) || nextOrder.length !== orderedIds.length) mset(definition, "link_order", nextOrder);
}
function recordInteriorNodeOrder(definition, stamps, nodeKey, key) {
	const nodeOrder = definition.get("node_order");
	const orderedIds = Array.isArray(nodeOrder) ? [...nodeOrder] : [];
	const definitionId = String(definition.get("id") ?? "");
	const orderStampKey = (candidate) => JSON.stringify([
		"interior_node_order",
		definitionId,
		candidate
	]);
	const additions = Object.create(null);
	for (const candidate of orderedIds.map(String)) {
		const addedStamp = stamps.get(orderStampKey(candidate));
		if (Array.isArray(addedStamp)) additions[candidate] = addedStamp;
	}
	const wasAdded = Object.hasOwn(additions, nodeKey);
	const wasPresent = orderedIds.some((candidate) => String(candidate) === nodeKey);
	const nextOrder = addInteriorLinkOrder(orderedIds, nodeKey, key, additions);
	if (!wasPresent || wasAdded) mset(stamps, orderStampKey(nodeKey), key);
	if (nextOrder.some((candidate, index) => candidate !== orderedIds[index]) || nextOrder.length !== orderedIds.length) mset(definition, "node_order", nextOrder);
}
function reconcileInteriorNodeLinkRefs(scope, nodeId, node) {
	const id = String(nodeId);
	const inbound = /* @__PURE__ */ new Map();
	const outbound = /* @__PURE__ */ new Map();
	scope.links.forEach((raw) => {
		if (typeof raw !== "object" || raw === null || Array.isArray(raw)) return;
		const link = raw;
		if (String(link.origin_id) === id && typeof link.origin_slot === "number") {
			const port = outbound.get(link.origin_slot) ?? [];
			port.push(link.id);
			outbound.set(link.origin_slot, port);
		}
		if (String(link.target_id) === id && typeof link.target_slot === "number") inbound.set(link.target_slot, link.id);
	});
	const inputs = node.get("inputs");
	if (inputs instanceof YArray) inputs.forEach((slot, index) => {
		if (slot instanceof YMap) mset(slot, "link", inbound.get(index) ?? null);
	});
	const outputs = node.get("outputs");
	if (outputs instanceof YArray) outputs.forEach((slot, index) => {
		if (!(slot instanceof YMap)) return;
		const links = new YArray();
		links.push(outbound.get(index) ?? []);
		mset(slot, "links", links);
	});
}
function applyConnect(doc, op, catalog) {
	requireOpOnlyValid(op);
	if (op.path && op.path.length > 0) {
		const scope = resolveInteriorGraphScope(doc, op, catalog);
		if (scope === null) return "no-op";
		return applyInteriorConnect(doc, op, scope);
	}
	const nodes = nodesMap(doc);
	const dst = nodes.get(String(op.to_node));
	if (!dst) return "no-op";
	let count = null;
	if (op.grow?.inputcount != null) {
		const widget = op.grow.inputcount.widget;
		if (typeof widget !== "string") throw new OpRejectedError("malformed_op", "connect: grow.inputcount needs a widget name");
		rejectIfOpaqueWidgets(dst, widget);
		validateWidgetName(catalog, String(dst.get("type") ?? ""), widget, dst);
		assertWritableValue(op.grow.inputcount.value, "connect: grow.inputcount");
		count = {
			widget,
			value: op.grow.inputcount.value
		};
	}
	const linkRefusal = arrayItemRefusal(op.link_id) ?? mapValueRefusal(op.link_id);
	if (linkRefusal !== null) throw new OpRejectedError("malformed_op", `connect: link_id: ${linkRefusal}`);
	const src = nodes.get(String(op.from_node));
	const sourceOutputs = src ? requireOutputSlot(src, op) : null;
	function claimDestination(dst) {
		if (op.grow != null && op.grow.promoted === true) {
			if (!claimLinkIdentity(doc, op)) return "lww-dropped";
			const claimed = claimPromotedInput(doc, dst, op);
			if (claimed === null) return "lww-dropped";
			return claimed;
		}
		if (op.grow != null) {
			if (!claimLinkIdentity(doc, op)) return "lww-dropped";
			if (!src) return "no-op";
			return growInputSlot(doc, dst, op, count, catalog);
		}
		const toIdx = op.to_slot;
		if (!claimConcreteInput(dst, toIdx)) return "lww-dropped";
		return toIdx;
	}
	function claimConcreteInput(dst, toIdx) {
		const ins = dst.get("inputs");
		if (!(ins instanceof YArray) || toIdx >= ins.length) throw new OpRejectedError("input_slot_missing", `connect: input slot ${String(toIdx)} not found on node ${String(op.to_node)}`);
		const slot = ins.get(toIdx);
		if (!(slot instanceof YMap)) throw new OpRejectedError("input_slot_missing", `connect: input slot ${toIdx} is not a slot record`);
		if (!claimLinkIdentity(doc, op)) return false;
		const stamps = stampsMap(doc);
		const targetKey = stampTargetKey(op);
		const prior = stamps.get(targetKey);
		const key = stampKey(op);
		if (prior != null && compareStampKeys(key, prior) <= 0) return false;
		mset(stamps, targetKey, key);
		const prev = slot.get("link");
		if (prev != null && prev !== op.link_id) removeLink(doc, prev);
		return true;
	}
	const toIdx = claimDestination(dst);
	if (typeof toIdx !== "number") return toIdx;
	if (!src || !sourceOutputs) return "no-op";
	return installConnect(doc, op, dst, sourceOutputs, toIdx);
}
function installConnect(doc, op, dst, outs, toIdx) {
	const links = linksMap(doc);
	const linkKey = String(op.link_id);
	if (!links.has(linkKey)) mset(links, linkKey, [
		op.link_id,
		op.from_node,
		op.from_slot,
		op.to_node,
		toIdx,
		op.link_type
	]);
	const ins = dst.get("inputs");
	mset(ins.get(toIdx), "link", op.link_id);
	const outPort = outs.get(op.from_slot);
	let outLinks = outPort.get("links");
	if (!(outLinks instanceof YArray)) {
		outLinks = new YArray();
		mset(outPort, "links", outLinks);
	}
	if (!outLinks.toArray().includes(op.link_id)) apush(outLinks, op.link_id);
	const tuple = links.get(linkKey);
	const destination = operationLinkDestination(ins.get(toIdx), toIdx, op);
	const state = {
		version: 1,
		authority: {
			kind: "operation",
			stamp: stampKey(op)
		},
		tuple: structuredClone(tuple),
		destination
	};
	mset(linkStateMap(doc), linkKey, state);
	return "applied";
}
/** Capture the destination that was actually installed, without reclassifying it as an import. */
function operationLinkDestination(slot, toSlot, op) {
	const slotRecord = slot.toJSON();
	if (op.grow?.promoted === true) return {
		kind: "promoted",
		to_slot: toSlot,
		name: op.grow.name,
		slot: slotRecord
	};
	if (op.grow != null) return {
		kind: "autogrow",
		to_slot: toSlot,
		slot: slotRecord,
		request: structuredClone(op.grow)
	};
	return {
		kind: "concrete",
		to_slot: toSlot,
		slot: slotRecord
	};
}
/** Claim the normalized complete-tuple link register (schema Amendment A18). */
function claimLinkIdentity(doc, op, scope) {
	const stamps = stampsMap(doc);
	const normalizedId = String(op.link_id);
	const targetKey = JSON.stringify([
		"link",
		...scope && op.path ? [op.path.map(String)] : [],
		normalizedId
	]);
	const prior = stamps.get(targetKey);
	const key = stampKey(op);
	if (prior != null && compareStampKeys(key, prior) <= 0) return false;
	const links = scope?.links ?? linksMap(doc);
	if (links.has(normalizedId)) mdel(links, normalizedId);
	if (scope) scrubNodeLinkRefs(scope.nodes, (candidate) => candidate != null && String(candidate) === normalizedId);
	else {
		scrubLinkRefs(doc, (candidate) => candidate != null && String(candidate) === normalizedId);
		const linkState = linkStateMap(doc);
		if (linkState.has(normalizedId)) mdel(linkState, normalizedId);
	}
	mset(stamps, targetKey, key);
	return true;
}
/**
* Promoted input (Amendment A15; comfy-cli `_apply_connect` with
* `grow.promoted`, PR #815 at `ba0b0b92abcc86b01e8a6704d07088f92afe7aa7`):
* the destination is a subgraph instance and `grow.name` is
* one of its definition's declared inputs. The frontend rebuilds those
* `inputs[]` entries from the definition on load, so the instance may not
* carry one yet — materialize it, or reuse the entry that already carries the
* name. Returns the slot index, or `null` when the op lost the LWW gate.
*
* ONE register, gated. Two connects into one declared input contend for one
* slot exactly as two concrete connects do, so the register
* `("input", to_node, "grow", <full declared name>)` — comfy-cli's
* `_write_target` for a promoted grow since amendment v1.5 (PR #818), which
* also gates it — is claimed under the `[base_version, actor, op_id]` order,
* the prior occupant retired whole, and the loser dropped. The FULL name, not
* the autogrow base: declared names may contain dots.
*
* The slot is materialized ONCE THE GATE PASSES, whether or not the source
* still exists: `[connect, delete src]` and `[delete src, connect]` then both
* end with the input present and empty, rather than present in one order and
* absent in the other (the autogrow source-delete race, §2.5 item 2, does not
* recur here).
*/
function claimPromotedInput(doc, dst, op) {
	const grow = op.grow;
	if (typeof grow.name !== "string" || typeof grow.type !== "string") throw new OpRejectedError("malformed_op", "connect: grow payload needs name and type");
	const stamps = stampsMap(doc);
	const targetKey = stampTargetKey(op);
	const prior = stamps.get(targetKey);
	const key = stampKey(op);
	if (prior != null && compareStampKeys(key, prior) <= 0) return null;
	mset(stamps, targetKey, key);
	let ins = dst.get("inputs");
	if (!(ins instanceof YArray)) {
		ins = new YArray();
		mset(dst, "inputs", ins);
	}
	const insArr = ins;
	let existing = -1;
	insArr.forEach((slot, idx) => {
		if (existing >= 0 || !(slot instanceof YMap)) return;
		if (slot.get("grow_id") === op.link_id || slot.get("name") === grow.name) existing = idx;
	});
	if (existing >= 0) {
		const slot = insArr.get(existing);
		const prev = slot.get("link");
		if (prev != null && prev !== op.link_id) removeLink(doc, prev);
		if (slot.has("grow_id") && slot.get("grow_id") !== op.link_id) mset(slot, "grow_id", op.link_id);
		return existing;
	}
	const slot = new YMap();
	slot.set("name", grow.name);
	slot.set("type", grow.type);
	slot.set("link", null);
	slot.set("grow_id", op.link_id);
	if (grow.widget) slot.set("widget", { name: grow.widget });
	apush(insArr, slot);
	return insArr.length - 1;
}
/**
* Autogrow: find or append the grown input slot, keyed by `grow_id` (the
* link id) so replay is idempotent AND non-clobbering. Returns the slot index.
* The inputcount family (§8.4) additionally performs the stamped count-widget
* write when (and only when) the slot is actually grown.
*/
function growInputSlot(doc, dst, op, count, catalog) {
	const grow = op.grow;
	if (typeof grow.name !== "string" || typeof grow.type !== "string") throw new OpRejectedError("malformed_op", "connect: grow payload needs name and type");
	let ins = dst.get("inputs");
	if (!(ins instanceof YArray)) {
		ins = new YArray();
		mset(dst, "inputs", ins);
	}
	const insArr = ins;
	const family = grow.name.split(".", 1)[0];
	const rankScope = grow.inputcount != null && !grow.name.includes(".") ? "__inputcount__" : family;
	const growStampKey = JSON.stringify([
		"grow",
		String(op.to_node),
		String(op.link_id),
		rankScope
	]);
	const stamps = stampsMap(doc);
	let existing = -1;
	insArr.forEach((slot, idx) => {
		if (slot instanceof YMap && slot.get("grow_id") === op.link_id) existing = idx;
	});
	if (existing >= 0) return existing;
	let name;
	if (grow.inputcount != null) name = nextInputcountName(insArr, grow.name);
	else {
		const base = grow.name.split(".", 1)[0];
		const template = grow.widget ? null : catalogEntry(catalog, String(dst.get("type") ?? ""))?.autogrow_templates?.[base] ?? null;
		name = nextAutogrowName(insArr, grow.name, template);
	}
	const slot = new YMap();
	slot.set("name", name);
	slot.set("type", grow.type);
	slot.set("link", null);
	slot.set("grow_id", op.link_id);
	if (grow.widget) slot.set("widget", { name: grow.widget });
	apush(insArr, slot);
	mset(stamps, growStampKey, stampKey(op));
	mset(stamps, growRequestKey(op.to_node, op.link_id, rankScope), [
		grow.name,
		grow.widget ?? null,
		grow.inputcount != null
	]);
	const toIdx = normalizeGrowFamily({
		doc,
		inputs: insArr,
		dst,
		catalog,
		family,
		rankScope
	}, op.to_node, op.link_id, insArr.length - 1);
	if (count !== null) applyInputcountBump(doc, dst, op, count);
	return toIdx;
}
/** `__stamps` key holding a grow's own request, companion to its `["grow", ...]` stamp. */
function growRequestKey(toNode, growId, family) {
	return JSON.stringify([
		GROW_REQUEST_TAG,
		String(toNode),
		String(growId),
		family
	]);
}
/**
* Canonicalize concurrent grown slots of one family by their op stamp,
* including the slot index recorded in each link tuple, so two replicas that
* saw the grows in different orders agree on names and indexes (#11).
*
* Returns the index this op's own slot ended up at; `appendedIndex` is the
* index it was appended to, used when the family holds a single grow or when
* the caller's grow somehow has no stamped record to rank.
*/
function normalizeGrowFamily(ctx, toNode, currentGrowId, appendedIndex) {
	const { doc, inputs, dst, catalog, family, rankScope } = ctx;
	const stamps = stampsMap(doc);
	const records = [];
	inputs.forEach((value, index) => {
		if (!(value instanceof YMap) || value.get("grow_id") == null) return;
		const growId = value.get("grow_id");
		const key = JSON.stringify([
			"grow",
			String(toNode),
			String(growId),
			rankScope
		]);
		const stamp = stamps.get(key);
		const request = stamps.get(growRequestKey(toNode, growId, rankScope));
		if (stamp && request) records.push({
			index,
			slot: value,
			stamp,
			request
		});
	});
	if (records.length <= 1) return records[0]?.index ?? appendedIndex;
	records.sort((a, b) => compareStampKeys(a.stamp, b.stamp));
	const positions = records.map((record) => record.index).sort((a, b) => a - b);
	const snapshots = records.map(({ slot }) => Object.fromEntries(slot.entries()));
	const occupied = /* @__PURE__ */ new Set();
	inputs.forEach((value) => {
		if (value instanceof YMap && !records.some(({ slot }) => slot === value)) occupied.add(value.get("name"));
	});
	const templates = catalog?.types[String(dst.get("type") ?? "")]?.autogrow_templates;
	const names = [];
	for (const { request } of records) {
		const [requested, widget, isInputcount] = request;
		let name;
		if (isInputcount) name = nextInputcountName(inputs, requested, occupied);
		else name = nextAutogrowName(inputs, requested, widget ? null : templates?.[family] ?? null, occupied);
		names.push(name);
		occupied.add(name);
	}
	snapshots.forEach((snapshot, rank) => {
		const target = records.find((record) => record.index === positions[rank]).slot;
		const desired = {
			...snapshot,
			name: names[rank]
		};
		for (const key of [...target.keys()]) if (!(key in desired)) mdel(target, key);
		for (const [key, value] of Object.entries(desired)) if (target.get(key) !== value) mset(target, key, value);
		const linkId = snapshot["grow_id"];
		const link = linksMap(doc).get(String(linkId));
		if (Array.isArray(link)) {
			const updated = [...link];
			updated[4] = positions[rank];
			mset(linksMap(doc), String(linkId), updated);
			const state = linkStateMap(doc).get(String(linkId));
			if (typeof state === "object" && state !== null && !Array.isArray(state)) {
				const descriptor = state;
				mset(linkStateMap(doc), String(linkId), {
					...structuredClone(descriptor),
					tuple: structuredClone(updated),
					destination: {
						...structuredClone(descriptor.destination),
						to_slot: positions[rank],
						slot: structuredClone(desired)
					}
				});
			}
		}
	});
	const wantedRank = snapshots.findIndex((snapshot) => String(snapshot["grow_id"]) === String(currentGrowId));
	return wantedRank >= 0 ? positions[wantedRank] : appendedIndex;
}
/**
* §8.4 second register: a stamped write of the family's count widget, sharing
* the connect's op_id/stamp, through the SAME LWW gate as an explicit
* set_widget on `("widget", to_node, widget)`. The written value is the
* mint-time-planned count carried by the op — never re-derived post-collision.
*
* Deviation from Python, documented: comfy-cli skips the bump when it has no
* catalog (it cannot resolve name→index without one); this applier's widget
* writes are name-keyed and need no index, so the bump is unconditional.
*/
function applyInputcountBump(doc, dst, op, ic) {
	const stamps = stampsMap(doc);
	if (nodeIncarnation(dst) !== (op.node_incarnation ?? "0")) return;
	const targetKey = widgetTargetKey(op.to_node, op.node_incarnation ?? "0", ic.widget);
	const prior = stamps.get(targetKey);
	const key = stampKey(op);
	if (prior != null && compareStampKeys(key, prior) <= 0) return;
	mset(widgetsOf(dst), ic.widget, structuredClone(ic.value));
	mset(stamps, targetKey, key);
}
function slotNames(ins) {
	const taken = /* @__PURE__ */ new Set();
	ins.forEach((slot) => {
		if (slot instanceof YMap) taken.add(slot.get("name"));
	});
	return taken;
}
/** comfy-cli `_next_autogrow_name` + `_first_free_autogrow_index`: prefer the requested name; on collision, the lowest free `{base}.{elem(N)}`. */
function nextAutogrowName(ins, requested, template, occupied) {
	const taken = occupied ?? slotNames(ins);
	if (!taken.has(requested)) return requested;
	const base = requested.split(".", 1)[0];
	const elem = (n) => {
		if (template?.names?.length) return n < template.names.length ? template.names[n] : `${template.names[template.names.length - 1]}${n}`;
		if (template?.prefix) return `${template.prefix}${n}`;
		return `${base.endsWith("s") ? base.slice(0, -1) : base}${n}`;
	};
	let n = 0;
	while (taken.has(`${base}.${elem(n)}`)) n++;
	return `${base}.${elem(n)}`;
}
/** comfy-cli `_next_inputcount_name`: bare `{elem}_N` keys, next free N on collision. */
function nextInputcountName(ins, requested, occupied) {
	const taken = occupied ?? slotNames(ins);
	if (!taken.has(requested)) return requested;
	const sep = requested.lastIndexOf("_");
	const elem = sep >= 0 ? requested.slice(0, sep) : "";
	const nStr = sep >= 0 ? requested.slice(sep + 1) : requested;
	let n = /^\d+$/.test(nStr) ? parseInt(nStr, 10) : 1;
	let name = `${elem}_${n}`;
	while (taken.has(name)) {
		n++;
		name = `${elem}_${n}`;
	}
	return name;
}
/** Drop a link tuple and scrub every input/output reference to it (comfy-cli `_remove_link`). */
function removeLink(doc, linkId) {
	const links = linksMap(doc);
	const key = String(linkId);
	if (links.has(key)) mdel(links, key);
	scrubLinkRefs(doc, (candidate) => candidate != null && String(candidate) === key);
	const linkState = linkStateMap(doc);
	if (linkState.has(key)) mdel(linkState, key);
}
function removeLinkInScope(scope, linkId) {
	const key = String(linkId);
	if (scope.links.has(key)) mdel(scope.links, key);
	scrubNodeLinkRefs(scope.nodes, (candidate) => candidate != null && String(candidate) === key);
	const linkOrder = scope.definition.get("link_order");
	if (Array.isArray(linkOrder)) mset(scope.definition, "link_order", removeInteriorLinkOrder(linkOrder, key));
	for (const side of ["inputs", "outputs"]) scrubDefinitionSlotLinkIds(scope.definition, side, key);
}
/** Drop a removed interior link from the definition's own subgraph input/output `linkIds`. */
function scrubDefinitionSlotLinkIds(definition, side, key) {
	const slots = definition.get(side);
	if (!Array.isArray(slots)) return;
	let changed = false;
	const next = slots.map((slot) => {
		const linkIds = slot?.linkIds;
		if (!Array.isArray(linkIds)) return slot;
		const kept = linkIds.filter((id) => String(id) !== key);
		if (kept.length === linkIds.length) return slot;
		changed = true;
		return {
			...slot,
			linkIds: kept
		};
	});
	if (changed) mset(definition, side, next);
}
/** Scrub input/output references selected by one shared link-id predicate. */
function scrubLinkRefs(doc, shouldRemove) {
	scrubNodeLinkRefs(nodesMap(doc), shouldRemove);
}
function scrubNodeLinkRefs(nodes, shouldRemove) {
	nodes.forEach((node) => {
		const ins = node.get("inputs");
		if (ins instanceof YArray) ins.forEach((slot) => {
			if (slot instanceof YMap && shouldRemove(slot.get("link"))) mset(slot, "link", null);
		});
		const outs = node.get("outputs");
		if (outs instanceof YArray) outs.forEach((port) => {
			if (!(port instanceof YMap)) return;
			const outLinks = port.get("links");
			if (outLinks instanceof YArray) {
				const arr = outLinks.toArray();
				for (let i = arr.length - 1; i >= 0; i--) if (shouldRemove(arr[i])) adel(outLinks, i);
			}
		});
	});
}
/**
* `delete_node` writes TWO independent registers, and conflating them is a
* convergence bug:
*
* 1. **Node presence** — `("node", id)`, LWW-gated against a concurrent
*    re-add (issue #11).
* 2. **Link severance** — the link ids the op explicitly names in
*    `removed_links`. Removing a named link is monotonic (a link id is never
*    reissued) and concerns OTHER nodes' slots, so it commutes with a re-add
*    and must run even when the presence gate is lost. Gating it made
*    `[delete, add]` end with `links: []` and `[add, delete]` end with the
*    link still installed.
*
* Links merely INCIDENT to the node — not named by the op — are severed only
* when the node actually goes away, because a node that survives the gate
* keeps its own wiring.
*/
/**
* VALIDATE BEFORE MUTATE: the field allowlist, the node id and the value's
* encodability are all op-only checks and all precede the first write, so a
* rejected op leaves the document byte-identical.
*/
function validateSetNodeField(op) {
	if (op.node_id === void 0) throw new OpRejectedError("malformed_op", "set_node_field: missing node_id");
	if (!WRITABLE_NODE_FIELDS.includes(op.field)) throw new OpRejectedError("malformed_op", `set_node_field: '${String(op.field)}' is not a writable field; expected one of ${WRITABLE_NODE_FIELDS.join(", ")}`);
	if (op.node_incarnation !== void 0 && (typeof op.node_incarnation !== "string" || op.node_incarnation.length === 0)) throw new OpRejectedError("malformed_op", "set_node_field: node_incarnation must be a non-empty string");
	validateSetNodeFieldValue(op);
}
function validateSetNodeFieldValue(op) {
	if (op.value === null) return;
	switch (op.field) {
		case "title":
			if (typeof op.value !== "string") throw new OpRejectedError("malformed_op", "set_node_field: title must be a string or null");
			break;
		case "mode":
			if (!Number.isInteger(op.value) || op.value < 0) throw new OpRejectedError("malformed_op", "set_node_field: mode must be a non-negative integer or null");
			break;
		case "flags.collapsed":
		case "flags.pinned":
			if (typeof op.value !== "boolean") throw new OpRejectedError("malformed_op", `set_node_field: ${op.field} must be a boolean or null`);
			break;
		default: assertNever(op, "applier.validateSetNodeFieldValue");
	}
}
function applySetNodeField(doc, op) {
	validateSetNodeField(op);
	const stamps = stampsMap(doc);
	const targetKey = stampTargetKey(op);
	const prior = stamps.get(targetKey);
	const stamp = stampKey(op);
	if (prior != null && compareStampKeys(stamp, prior) <= 0) return "lww-dropped";
	const node = nodesMap(doc).get(String(op.node_id));
	if (!(node instanceof YMap)) return "no-op";
	if (nodeIncarnation(node) !== (op.node_incarnation ?? "0")) return "no-op";
	const [head, leaf] = op.field.split(".");
	if (leaf === void 0) writeNodeField(node, head, op.value);
	else {
		const nested = node.get(head);
		const flags = nested instanceof YMap ? nested : new YMap();
		if (!(nested instanceof YMap)) mset(node, head, flags);
		writeNodeField(flags, leaf, op.value);
	}
	mset(stamps, targetKey, stamp);
	return "applied";
}
/** `null` clears the key so the field round-trips as absent in workflow JSON. */
function writeNodeField(target, key, value) {
	if (value === null) mdel(target, key);
	else mset(target, key, value);
}
/** Every `delete_node` precondition that reads only the op, checked before any document read (KA-4). */
function requireDeleteNodeValid(op) {
	if (op.node_id === void 0) throw new OpRejectedError("malformed_op", "delete_node: missing node_id");
	if (op.path !== void 0 && (!Array.isArray(op.path) || op.path.length === 0)) throw new OpRejectedError("malformed_op", "delete_node: path must be a non-empty array when present");
	if (op.container_incarnation !== void 0 && (typeof op.container_incarnation !== "string" || op.container_incarnation.length === 0)) throw new OpRejectedError("malformed_op", "delete_node: container_incarnation must be a non-empty string");
	const removedLinks = op.removed_links ?? [];
	if (typeof removedLinks[Symbol.iterator] !== "function") throw new OpRejectedError("malformed_op", `delete_node: removed_links must be iterable, got ${typeof removedLinks}`);
	return removedLinks;
}
function applyDeleteNode(doc, op, catalog) {
	const removedLinks = requireDeleteNodeValid(op);
	const route = op.path ? { path: op.path } : {};
	if (op.container_incarnation !== void 0) route.node_incarnation = op.container_incarnation;
	const interiorScope = op.path ? resolveInteriorGraphScope(doc, route, catalog, "delete_node", true, true) : null;
	if (interiorScope) return applyInteriorDeleteNode(doc, op, interiorScope, removedLinks);
	const nodes = nodesMap(doc);
	const key = String(op.node_id);
	const stamps = stampsMap(doc);
	const targetKey = stampTargetKey(op);
	const prior = stamps.get(targetKey);
	const stamp = stampKey(op);
	const presenceWon = prior == null || compareStampKeys(stamp, prior) > 0;
	const nodeWasPresent = nodes.has(key);
	function deletePresence() {
		const node = nodes.get(key);
		if (node instanceof YMap) {
			const definition = resolveDefinition(doc, String(node.get("type") ?? ""));
			if (definition) mset(stamps, interiorRouteKey(key, nodeIncarnation(node)), String(definition.get("id")));
		}
		mset(stamps, targetKey, stamp);
		if (nodes.has(key)) mdel(nodes, key);
	}
	if (presenceWon) deletePresence();
	const links = linksMap(doc);
	const removed = new Set(removedLinks);
	const removedIds = new Set([...removed].map(String));
	const toDelete = [];
	links.forEach((ln, k) => {
		const tuple = ln;
		if (removed.has(tuple[0])) {
			toDelete.push({
				key: k,
				retire: true
			});
			return;
		}
		if (!presenceWon) return;
		if (String(tuple[1]) === key || String(tuple[3]) === key) toDelete.push({
			key: k,
			retire: false
		});
	});
	for (const entry of toDelete) {
		mdel(links, entry.key);
		if (entry.retire && linkStateMap(doc).has(entry.key)) mdel(linkStateMap(doc), entry.key);
	}
	const retiredStranded = retireStrandedLinks(doc, removedIds);
	scrubDanglingLinkRefs(doc);
	if (!presenceWon && toDelete.length === 0 && !retiredStranded) return "lww-dropped";
	return nodeWasPresent || toDelete.length > 0 || retiredStranded ? "applied" : "no-op";
}
function applyInteriorDeleteNode(doc, op, scope, removedLinks) {
	const nodeKey = String(op.node_id);
	const stamps = stampsMap(doc);
	const targetKey = stampTargetKey(op);
	const prior = stamps.get(targetKey);
	const stamp = stampKey(op);
	const presenceWon = prior == null || compareStampKeys(stamp, prior) > 0;
	const nodeWasPresent = scope.nodes.has(nodeKey);
	if (presenceWon) {
		mset(stamps, targetKey, stamp);
		if (nodeWasPresent) mdel(scope.nodes, nodeKey);
	}
	const named = new Set([...removedLinks].map(String));
	const toDelete = /* @__PURE__ */ new Set();
	scope.links.forEach((raw, linkKey) => {
		if (typeof raw !== "object" || raw === null || Array.isArray(raw)) return;
		const link = raw;
		const id = String(link.id ?? linkKey);
		if (named.has(id)) {
			toDelete.add(linkKey);
			return;
		}
		if (presenceWon && (String(link.origin_id) === nodeKey || String(link.target_id) === nodeKey)) toDelete.add(linkKey);
	});
	for (const linkKey of toDelete) removeLinkInScope(scope, linkKey);
	if (!presenceWon && toDelete.size === 0) return "lww-dropped";
	return nodeWasPresent || toDelete.size > 0 ? "applied" : "no-op";
}
function retireStrandedLinks(doc, removedIds) {
	let retiredStranded = false;
	for (const [linkKey, raw] of linkStateMap(doc).entries()) {
		if (typeof raw !== "object" || raw === null) continue;
		const tuple = raw.tuple;
		if (Array.isArray(tuple) && removedIds.has(String(tuple[0]))) {
			mdel(linkStateMap(doc), linkKey);
			retiredStranded = true;
		}
	}
	return retiredStranded;
}
/**
* Reinstall coherent live topology from retained first-class descriptors after
* an endpoint is re-added. Endpoint deletion strands intent but does not
* retire it; explicit disconnect/replacement/delete removed_links do.
* Descriptors are retained indefinitely, including across compaction, until
* one of those semantic retirement operations wins.
*/
function restoreDurableLinks(doc, nodeId) {
	const restoredEndpoint = String(nodeId);
	const nodes = nodesMap(doc);
	linkStateMap(doc).forEach((raw, linkKey) => {
		if (typeof raw !== "object" || raw === null) return;
		const state = raw;
		const tuple = state.tuple;
		if (!Array.isArray(tuple) || tuple.length !== 6) return;
		if (String(tuple[1]) !== restoredEndpoint && String(tuple[3]) !== restoredEndpoint) return;
		const src = nodes.get(String(tuple[1]));
		const dst = nodes.get(String(tuple[3]));
		if (!src || !dst) return;
		const outs = src.get("outputs");
		if (!(outs instanceof YArray) || !(outs.get(tuple[2]) instanceof YMap)) return;
		const slot = restoreDestinationInput(dst, state);
		if (slot === null) return;
		const incumbent = slot.get("link");
		if (incumbent != null && String(incumbent) !== String(tuple[0])) return;
		const links = linksMap(doc);
		if (!links.has(linkKey)) mset(links, linkKey, structuredClone(tuple));
		mset(slot, "link", tuple[0]);
		const outPort = outs.get(tuple[2]);
		let outLinks = outPort.get("links");
		if (!(outLinks instanceof YArray)) {
			outLinks = new YArray();
			mset(outPort, "links", outLinks);
		}
		if (!outLinks.toArray().some((value) => String(value) === String(tuple[0]))) apush(outLinks, tuple[0]);
	});
}
function restoreDestinationInput(dst, state) {
	let ins = dst.get("inputs");
	if (!(ins instanceof YArray)) {
		ins = new YArray();
		mset(dst, "inputs", ins);
	}
	const inputArray = ins;
	const destination = state.destination;
	if (!destination || typeof destination.to_slot !== "number") return null;
	while (inputArray.length <= destination.to_slot) {
		const slotIndex = inputArray.length;
		if (slotIndex !== destination.to_slot) return null;
		const slot = new YMap();
		for (const [key, value] of Object.entries(destination.slot)) slot.set(key, structuredClone(value));
		inputArray.insert(slotIndex, [slot]);
	}
	const slot = inputArray.get(destination.to_slot);
	return slot instanceof YMap ? slot : null;
}
/**
* Rewrite ONE node's slot-level link references from the live `links` map:
* `inputs[i].link` is the link whose tuple lands on slot `i`, and
* `outputs[j].links` is every link leaving slot `j`. Used after `add_node`
* replaces a node that was already present, where the payload's link
* references are mint-time state that the live links map has moved past.
* Writes are bounded by the node's degree.
*/
function reconcileNodeLinkRefs(doc, nodeId, node) {
	const id = String(nodeId);
	const inbound = /* @__PURE__ */ new Map();
	const outbound = /* @__PURE__ */ new Map();
	linksMap(doc).forEach((ln) => {
		const tuple = ln;
		if (String(tuple[1]) === id && typeof tuple[2] === "number") {
			const port = outbound.get(tuple[2]) ?? [];
			port.push(tuple[0]);
			outbound.set(tuple[2], port);
		}
		if (String(tuple[3]) === id && typeof tuple[4] === "number") inbound.set(tuple[4], tuple[0]);
	});
	const ins = node.get("inputs");
	if (ins instanceof YArray) ins.forEach((slot, idx) => {
		if (!(slot instanceof YMap)) return;
		const want = inbound.get(idx) ?? null;
		if (slot.get("link") !== want) mset(slot, "link", want);
	});
	const outs = node.get("outputs");
	if (outs instanceof YArray) outs.forEach((port, idx) => {
		if (!(port instanceof YMap)) return;
		const want = outbound.get(idx) ?? [];
		const have = port.get("links");
		const haveArr = have instanceof YArray ? have.toArray() : [];
		if (haveArr.length === want.length && haveArr.every((v, i) => v === want[i])) return;
		const replacement = new YArray();
		replacement.push(want);
		mset(port, "links", replacement);
	});
}
/**
* Drop input `link` / output `links` references to link ids that no longer
* exist. Write count is bounded by the removed links' degree; the scan is
* O(nodes) read cost, accepted — schema §11.
*/
function scrubDanglingLinkRefs(doc) {
	const keptIds = /* @__PURE__ */ new Set();
	linksMap(doc).forEach((ln) => keptIds.add(ln[0]));
	scrubLinkRefs(doc, (linkId) => linkId != null && !keptIds.has(linkId));
}
function validateDisconnectOp(op) {
	if (!Number.isInteger(op.to_slot) || op.to_slot < 0) throw new OpRejectedError("input_slot_missing", `disconnect: input slot ${String(op.to_slot)} not found on node ${String(op.to_node)}`);
	const linkRefusal = arrayItemRefusal(op.link_id) ?? mapValueRefusal(op.link_id);
	if (linkRefusal !== null) throw new OpRejectedError("malformed_op", `disconnect: link_id: ${linkRefusal}`);
	stampKey(op);
}
function applyDisconnect(doc, op) {
	validateDisconnectOp(op);
	const dst = nodesMap(doc).get(String(op.to_node));
	if (!dst) return retireStrandedLink(doc, op) ? "applied" : "no-op";
	const ins = dst.get("inputs");
	if (!(ins instanceof YArray) || op.to_slot >= ins.length) throw new OpRejectedError("input_slot_missing", `disconnect: input slot ${String(op.to_slot)} not found on node ${String(op.to_node)}`);
	const slot = ins.get(op.to_slot);
	if (!(slot instanceof YMap)) throw new OpRejectedError("input_slot_missing", `disconnect: input slot ${op.to_slot} is not a slot record`);
	const prev = slot.get("link");
	if (prev == null && retireStrandedLink(doc, op)) return "applied";
	const stamps = stampsMap(doc);
	const targetKey = disconnectTargetKey(doc, op, prev);
	const prior = stamps.get(targetKey);
	const key = stampKey(op);
	if (prior != null && compareStampKeys(key, prior) <= 0) return "lww-dropped";
	mset(stamps, targetKey, key);
	if (prev != null) removeLink(doc, prev);
	return prev != null ? "applied" : "no-op";
}
/** A disconnect addresses the durable destination register that created the occupied slot. */
function disconnectTargetKey(doc, op, linkId) {
	const raw = linkId == null ? void 0 : linkStateMap(doc).get(String(linkId));
	if (typeof raw === "object" && raw !== null) {
		const destination = raw.destination;
		if (destination?.kind === "promoted") return JSON.stringify([
			"input",
			String(op.to_node),
			"grow",
			destination.name
		]);
		if (destination?.kind === "autogrow" && "request" in destination) return JSON.stringify([
			"input",
			String(op.to_node),
			"grow",
			destination.request.name.split(".", 1)[0]
		]);
	}
	return stampTargetKey(op);
}
/** Retire retained intent even when its destination endpoint is currently absent. */
function retireStrandedLink(doc, op) {
	let match;
	for (const [key, raw] of linkStateMap(doc).entries()) {
		if (typeof raw !== "object" || raw === null) continue;
		const state = raw;
		if (!Array.isArray(state.tuple) || !state.destination) continue;
		if (String(state.tuple[3]) === String(op.to_node) && state.destination.to_slot === op.to_slot) {
			match = {
				key,
				state
			};
			break;
		}
	}
	if (match === void 0) return false;
	const targetKey = disconnectTargetKey(doc, op, match.state.tuple[0]);
	const stamps = stampsMap(doc);
	const prior = stamps.get(targetKey);
	const stamp = stampKey(op);
	if (prior != null && compareStampKeys(stamp, prior) <= 0) return false;
	mset(stamps, targetKey, stamp);
	mdel(linkStateMap(doc), match.key);
	return true;
}
/**
* Empty nodes and links; reset `groups` to `[]` ONLY if the key already
* exists (schema §6). Preserves `extra`, `definitions`,
* `last_node_id`/`last_link_id` (id-reuse guard), and `__stamps` (post-clear
* writes still LWW correctly). O(doc) writes — inherent, standalone-only.
*
* `removed_nodes` is the AUTHORITATIVE target set (schema §6 amendment A7,
* FC-8: payloads are copied verbatim, never re-derived). Deriving the target
* set from `nodes.keys()` when the list was empty made the outcome depend on
* which concurrent `add_node` happened to arrive first (#11): a `clear([])`
* that outranks a concurrent add removed that add when it arrived second and
* kept it when it arrived first. A node the clear never saw is outside its
* scope and survives in both arrival orders.
*
* Links follow node presence exactly as `delete_node` does, rather than being
* wiped wholesale, so link survival is a function of the (now convergent)
* node set rather than of arrival order.
*/
function applyClear(doc, op) {
	if (!Array.isArray(op.removed_nodes)) throw new OpRejectedError("malformed_op", "clear: missing removed_nodes");
	const nodes = nodesMap(doc);
	const stamps = stampsMap(doc);
	const stamp = stampKey(op);
	let applied = false;
	let dropped = false;
	for (const nodeId of op.removed_nodes) {
		const k = String(nodeId);
		const targetKey = JSON.stringify(["node", k]);
		const prior = stamps.get(targetKey);
		if (prior != null && compareStampKeys(stamp, prior) <= 0) {
			dropped = true;
			continue;
		}
		mset(stamps, targetKey, stamp);
		if (nodes.has(k)) {
			mdel(nodes, k);
			applied = true;
		}
	}
	const links = linksMap(doc);
	const toDelete = [];
	links.forEach((ln, k) => {
		const tuple = ln;
		if (!nodes.has(String(tuple[1])) || !nodes.has(String(tuple[3]))) toDelete.push(k);
	});
	for (const k of toDelete) {
		mdel(links, k);
		applied = true;
	}
	scrubDanglingLinkRefs(doc);
	const meta = metaMap(doc);
	if (meta.has("groups")) {
		mset(meta, "groups", []);
		applied = true;
	}
	if (applied) return "applied";
	return dropped ? "lww-dropped" : "no-op";
}
// node_modules/.pnpm/@comfyorg+comfy-multi-player@0.3.14/node_modules/@comfyorg/comfy-multi-player/dist/read.js
/**
* Read-only snapshot surface — the supported way to READ a shared document
* without being handed anything you can write.
*
* WHY THIS EXISTS. The entrypoint deliberately re-exports only ADR-DISTRIBUTION-0004's three
* layout reads and the KA-1 encoding diagnostic from `src/doc.ts` (issue #18):
* the same import that hands you `nodesMap` for a read hands you a
* live `Y.Map`, and a `.set()` on it is an UNSTAMPED write — invisible to
* ordering (KA-2), to the LWW tiebreak, and to duplicate-op rejection (KA-4),
* so the replica silently diverges (KA-1, FC-5). Read-only *intent* was never
* the problem; reachability was.
*
* But every consumer call site that #18 broke is a READ, and the op layer is
* for writes. `project(doc, catalog)` is the supported FULL read and remains
* the right answer whenever the caller has the document's pinned catalog and
* wants canonical workflow JSON. The functions here cover the reads
* `project()` cannot serve:
*
*   - a follower that renders a document it holds NO catalog for, so it cannot
*     project (and must not — ADR-DISTRIBUTION-0004);
*   - the doc host's pre-apply guards, which must read `meta.catalog_version`
*     and probe node/op identity BEFORE (and precisely in order to decide
*     whether) projecting is safe;
*   - the cross-language conformance harness, which compares the `__applied`
*     and `__stamps` ledgers that no projection contains.
*
* WHAT MAKES IT SAFE — three properties, each covered by
* `test/readonly-surface.test.ts`:
*
*   1. NO LIVE HANDLE ESCAPES. Every value reachable from a return value is a
*      primitive, or a plain `Array`/`Object` this module constructed. No
*      `Y.AbstractType` instance is ever returned, at any depth.
*   2. IT IS A COPY, NOT A VIEW. `Y.Map#get`/`#toJSON` return the SAME object
*      reference that lives inside the Yjs item for a plain value, so handing
*      that back would let `snapshot.nodes["7"].pos[0] = 9` mutate the document
*      in place — an unstamped write through a "read" API. Every non-primitive
*      is rebuilt here.
*   3. IT IS DEEP-FROZEN. Every constructed object and array is
*      `Object.freeze`d, so a write attempt throws `TypeError` under ES module
*      strict mode rather than silently no-oping.
*
* ...and one more that matters to a follower specifically:
*
*   4. READS NEVER MATERIALIZE A ROOT. `Y.Doc#getMap(name)` CREATES the root
*      type when the document does not have it. A follower's document between
*      construction and its first `doc_update` frame has no roots at all, and a
*      read must not give it any. Every accessor here gates on
*      `doc.share.has(name)` first.
*   5. IT IS NOT A WAY AROUND THE KA-11 READ GATE. `project()` refuses a
*      document whose `meta.schema_version` this package cannot read (#38).
*      This surface reads the SAME layout by the SAME key names, so every
*      accessor refuses it too — see {@link assertSnapshotReadable} for the
*      two clauses and why the empty-document one is load-bearing.
*
* Nothing here is a substitute for the write path: shared state changes go
* through `applyOps` and nothing else.
*/
/**
* Depth ceiling for the snapshot walk.
*
* Yjs stores plain values by reference, so a self-referential value placed on a
* document in memory would make an unbounded walk recurse forever. Workflow
* JSON nests a handful of levels; 64 is far above anything legitimate and turns
* a hostile or corrupt document into a loud, bounded failure instead of a hung
* render loop.
*/
var MAX_SNAPSHOT_DEPTH = 64;
var EMPTY_RECORD = Object.freeze({});
/**
* Y value (or plain value read out of one) → deep-cloned, deep-frozen plain
* data. This is the whole enforcement mechanism; see the module header.
*/
function snapshot(value, depth) {
	if (depth > MAX_SNAPSHOT_DEPTH) throw new RangeError(`read: document value nests deeper than ${MAX_SNAPSHOT_DEPTH} levels — refusing to walk it`);
	if (value instanceof YMap) {
		const out = Object.create(null);
		value.forEach((v, k) => {
			out[k] = snapshot(v, depth + 1);
		});
		return Object.freeze(out);
	}
	if (value instanceof YArray) {
		const items = value.toArray();
		const out = new Array(items.length);
		for (let i = 0; i < items.length; i++) out[i] = snapshot(items[i], depth + 1);
		return Object.freeze(out);
	}
	if (value instanceof AbstractType) return snapshot(value.toJSON(), depth + 1);
	if (Array.isArray(value)) {
		const out = new Array(value.length);
		for (let i = 0; i < value.length; i++) out[i] = snapshot(value[i], depth + 1);
		return Object.freeze(out);
	}
	if (typeof value === "object" && value !== null) {
		const out = Object.create(null);
		for (const [k, v] of Object.entries(value)) out[k] = snapshot(v, depth + 1);
		return Object.freeze(out);
	}
	return value;
}
/**
* A root map, WITHOUT materializing it when it is absent (property 4 above).
*
* `doc.share.has(name)` is the presence test rather than `doc.share.get(name)
* instanceof Y.Map`, because a root that arrived through `Y.applyUpdate` is a
* generic `AbstractType` until `doc.getMap` coerces it — the coercion is a
* client-side reinterpretation of structs that already exist, so it adds no
* bytes to `encodeStateAsUpdate`.
*
* A document whose root of this name is a different concrete Y type is
* malformed; `doc.getMap` throws on it, and failing closed is the read-path
* posture (KA-11).
*/
function rootMap(doc, name) {
	if (!doc.share.has(name)) return void 0;
	return doc.getMap(name);
}
function snapshotRoot(doc, name) {
	const root = rootMap(doc, name);
	if (root === void 0) return EMPTY_RECORD;
	return snapshot(root, 0);
}
/**
* Whether this document has ever integrated a struct.
*
* DELIBERATELY VOCABULARY-FREE, and that is the whole point. The obvious
* implementation asks whether any of the schema §1 roots — `nodes`, `links`,
* `definitions`, `meta`, `__applied`, `__stamps` — holds an entry. It is also
* WRONG, in exactly the direction KA-11 cares about: those six names are v1's
* names, and KA-11 says the layout whose change REQUIRES a version bump is
* precisely the root-map names (`fixtures/golden-vectors/wire-layout.json`
* spells this out: "Renaming any of them is a layout break"). So a v2 document
* that renamed its roots — the repo's own worked example of what a v2 IS — is
* the one document a name-keyed probe cannot see. Measured: such a document
* carries 47 bytes and two structs, `project()` refuses it, and a name-keyed
* probe called it EMPTY and handed back `{nodes:{},links:{}}`. On a follower
* that diffs snapshots, an empty graph does not mean "nothing to draw"; it
* means "delete every node".
*
* `doc.store.clients` is the set of integrated structs, keyed by client. It is
* empty for a document that has never received anything, and non-empty the
* moment one has been integrated under ANY root name — so it answers "does
* this document carry something" without needing to know what v2 will call it.
*
* Three consequences worth being explicit about:
*
*   - a root REGISTERED but never written adds no struct, so `metaMap(doc)`
*     called by an unrelated reader (the #20 defect, and something the
*     frontend's own schema guard does on every frame) still leaves the
*     document "carrying nothing". That was the reason the earlier probe keyed
*     on content rather than root presence, and it survives here for free;
*   - a document whose entries were all DELETED still carries structs, so it
*     refuses rather than reading as empty. That is the fail-closed direction
*     and it matches `project()`;
*   - it touches no root, so there is no `Y.Doc#getMap` to throw a
*     constructor clash and no `catch` to decide what a clash means. A
*     previous version treated a clash as content, which made two 2-byte,
*     zero-struct documents disagree on whether they were empty depending on
*     which concrete Y type an unrelated caller had registered.
*
* Structs buffered as `store.pendingStructs` — an update whose dependencies
* have not arrived — are deliberately NOT counted. No reader can see a pending
* struct, so a replica holding only pending structs really is carrying nothing
* YET, and a follower mid-arrival needs an empty read there rather than a
* throw. Note this is not the same question as "has no bytes":
* `encodeStateAsUpdate` DOES re-emit the buffered update, so such a document
* is 20 bytes, not 2. Pinned by `stays empty for a document holding only
* structs it cannot integrate`.
*
* The `structs.length > 0` test rather than `clients.size > 0` is defensive
* and, as far as I could construct, EQUIVALENT: no document I could build —
* empty transaction, `getMap`-only, set-then-delete, GC'd subtree, pending-only
* — has a client key with an empty struct array. It is kept because it makes
* the predicate true by construction rather than by a Yjs implementation
* detail, and the mutant that swaps it survives the suite. Said here rather
* than left as an unexplained survivor.
*/
function carriesContent(doc) {
	for (const structs of doc.store.clients.values()) if (structs.length > 0) return true;
	return false;
}
/**
* The KA-11 read gate for this surface: **refuse a document that carries
* content under a schema this package cannot read; stay empty for a document
* that carries nothing.**
*
* WHY THIS EXISTS. `project()` refuses a document whose `meta.schema_version`
* is missing, older, newer, or not a version at all (#38/#60), because reading
* a v2 layout with v1 key names is the KA-11 mis-projection. This surface
* reads the SAME layout by the SAME key names, so without a gate here a
* consumer could route around `project()`'s refusal by calling `readGraph`
* instead and get exactly the mis-keyed read KA-11 forbids. A guard a consumer
* can walk around is decorative.
*
* WHY IT IS NOT JUST `assertReadableSchema`. A follower's document between
* construction and its first `doc_update` frame has no roots at all —
* `assertReadableSchema` alone would throw on it, because "no readable
* `schema_version`" is one of its refusal cases. Three things make returning
* empty the right answer there instead:
*
*   - there is no content to mis-key. KA-11 is about a reader silently
*     MIS-PROJECTING an incompatible document; a document that carries nothing
*     cannot be mis-projected, so refusing it buys no safety;
*   - the surface already behaves that way on `main`, and two tests that
*     landed with it pin the behaviour (`docCatalogPin` returns `""` for a
*     `new Y.Doc()`; a full pass over a root-less document materializes no
*     root). Refusing would be a regression, not a tightening;
*   - `migrate()`, by contrast, DOES refuse that document (#30). That is a
*     role split rather than a precedent to follow: `migrate()` is a host-only
*     WRITE, and a caller asking to migrate a document that says nothing about
*     its own version is asking for something incoherent. A pure read is not.
*
* So the two clauses are:
*
*   1. the document carries content, and its schema is not this package's →
*      throw the same `SchemaVersionError` `project()` throws;
*   2. the document carries nothing → return, and every accessor then yields
*      its empty value (`{}`, `[]`, `""`, `false`).
*
* There is no third clause, and in particular no "read it anyway" arm: a
* document that carries content and does not say which schema it is in is
* refused, exactly as `project()` refuses it.
*
* ONE DISPOSITION DIVERGENCE FROM `project()`, and it is the whole content of
* clause 2: the two share a PREDICATE (`readSchemaVersion`) and differ on what
* they do about a document that carries nothing. `project()` refuses it —
* Amendment A5 records that the doc host answers 400 for exactly that
* document, where it used to answer 200 with an empty graph. This surface
* returns empty. That is not parity lost by accident; it is the difference
* between a projection, which promises a workflow, and a snapshot read, which
* promises whatever is there.
*
* The version comparison itself is NOT redefined here. `readSchemaVersion` and
* `assertReadableSchema` are `schema-version.ts`'s, so this surface, the
* projection, and `migrate()` share one definition of "readable" and cannot
* drift into three.
*/
function assertSnapshotReadable(doc, context) {
	if (!carriesContent(doc)) return;
	assertReadableSchema(doc, context);
}
/**
* The per-node keys a graph snapshot carries.
*
* Deliberately a SUBSET, not the whole node. A node also holds `inputs`,
* `outputs`, `flags`, `properties`, `size`, `order`, `mode`, … and copying all
* of them costs about TWICE as much per frame as copying these four — 4.0x a
* raw live-handle read against `readGraph`'s 2.0x, re-measured at this commit
* with `node scripts/bench-read.mjs` — for data no current consumer reads.
* (An earlier "~5x" here was against a different baseline and is withdrawn;
* README and ADR-API-0005 both say "twice", and now so does this.) Adding a key here is a one-line,
* reviewable change; handing back the whole node forever is not.
*
* `project(doc, catalog)` remains the full-fidelity read for a caller that has
* the catalog and wants every field.
*/
var NODE_SNAPSHOT_KEYS = [
	"type",
	"pos",
	"widgets",
	OPAQUE_WIDGETS_KEY,
	WIDGET_FORM_KEY
];
/**
* Root-graph nodes and links, as deep-frozen plain data.
*
* For a follower that renders a document it holds no catalog for. Subgraph
* definitions are NOT included — no consumer reads them today, and an unread
* export is future reachability.
*
* A `nodes` entry that is not a Y.Map is skipped, matching what every consumer
* already does when walking the root map by hand.
*/
function readGraph(doc) {
	assertSnapshotReadable(doc, "readGraph");
	const nodes = Object.create(null);
	rootMap(doc, ROOT_NODES)?.forEach((node, id) => {
		if (!(node instanceof YMap)) return;
		const out = Object.create(null);
		for (const key of NODE_SNAPSHOT_KEYS) if (node.has(key)) out[key] = snapshot(node.get(key), 1);
		nodes[id] = Object.freeze(out);
	});
	const links = Object.create(null);
	rootMap(doc, ROOT_LINKS)?.forEach((raw, id) => {
		links[id] = snapshot(raw, 1);
	});
	return Object.freeze({
		nodes: Object.freeze(nodes),
		links: Object.freeze(links)
	});
}
/**
* The document's `meta` root as deep-frozen plain data — `schema_version`,
* `catalog_version`, the id high-water marks, and the schema §6 passthrough
* keys. Empty (frozen) for a document that has no `meta` root yet.
*/
function readMeta(doc) {
	assertSnapshotReadable(doc, "readMeta");
	return snapshotRoot(doc, ROOT_META);
}
/**
* Whether a node id already exists in the root graph.
*
* A boolean probe rather than "snapshot the graph and look": a host deciding
* whether an incoming `add_node` collides must not pay for a copy of the whole
* graph per op.
*/
function hasNode(doc, nodeId) {
	assertSnapshotReadable(doc, "hasNode");
	return rootMap(doc, "nodes")?.has(String(nodeId)) ?? false;
}
/**
* Whether the document has already applied this `op_id` (schema §4 dedupe
* ledger). Lets a host tell a genuine conflict from an idempotent replay
* without copying a ledger that grows with document history.
*/
function hasAppliedOp(doc, opId) {
	assertSnapshotReadable(doc, "hasAppliedOp");
	return rootMap(doc, "__applied")?.has(opId) ?? false;
}
/**
* Every `op_id` the document has applied, in the map's own key order (which is
* NOT a causal order — compare as a set).
*/
function appliedOpIds(doc) {
	assertSnapshotReadable(doc, "appliedOpIds");
	const root = rootMap(doc, ROOT_APPLIED);
	return Object.freeze(root === void 0 ? [] : [...root.keys()]);
}
/**
* The LWW ledger as plain frozen data: write-target key →
* `[base_version, actor, op_id]` (schema §3/§4). This is where per-op actor
* attribution is durably observable, and it is what a cross-language
* conformance harness compares — no projection contains it. It also carries
* counterless `grow_request` / `interior_route` companion rows.
*/
function readStamps(doc) {
	assertSnapshotReadable(doc, "readStamps");
	return snapshotRoot(doc, ROOT_STAMPS);
}
/** uuid4 hex: 32 lowercase `[0-9a-f]` chars (vocabulary §8.2). */
function mintOpId() {
	return createUuidv4().replaceAll("-", "");
}
function withEnvelope(operation, { actor, baseVersion }) {
	return {
		...operation,
		op_id: mintOpId(),
		actor,
		base_version: baseVersion,
		stamp: [baseVersion, actor]
	};
}
/**
* Attach wire identity to every operation. `op_id` is minted exactly once
* here — a retry re-sends the SAME minted ops (the sender never re-mints;
* changed-payload reuse rejects host-side).
*/
function mintWireOps(operations, context) {
	return operations.map((operation) => withEnvelope(operation, context));
}
function isBatchable(op) {
	return BATCHABLE_OPS.includes(op.op);
}
var WIRE_SCALAR_FIELDS = {
	op: "string",
	op_id: "string",
	actor: "string",
	base_version: "number"
};
function isStamp(value) {
	return Array.isArray(value) && value.length === 2 && typeof value[0] === "number" && typeof value[1] === "string";
}
function isRecord(value) {
	return typeof value === "object" && value !== null && !Array.isArray(value);
}
function isWireOp(value) {
	if (!isRecord(value)) return false;
	return Object.entries(WIRE_SCALAR_FIELDS).every(([field, type]) => typeof value[field] === type) && isStamp(value.stamp);
}
function envelopeOf({ op, op_id, actor, base_version, stamp }) {
	return {
		op,
		op_id,
		actor,
		base_version,
		stamp: [stamp[0], stamp[1]]
	};
}
function sameEnvelope(a, b) {
	return a.op === b.op && a.op_id === b.op_id && a.actor === b.actor && a.base_version === b.base_version && a.stamp[0] === b.stamp[0] && a.stamp[1] === b.stamp[1];
}
function stringifyOp(op) {
	try {
		const json = JSON.stringify(op);
		return typeof json === "string" ? { json } : { cause: /* @__PURE__ */ new TypeError("Operation did not serialize to JSON") };
	} catch (cause) {
		return { cause };
	}
}
function rejected(op, message) {
	return {
		admitted: false,
		op,
		cause: new TypeError(message)
	};
}
/**
* Serialize an op once to prove it can ride a `doc_ops` frame and learn its
* wire form and size. Never throws: anything `JSON.stringify` cannot turn
* into a wire object (a cycle in a custom-node value, a `toJSON` that throws
* or yields a non-object) comes back as a rejection carrying the cause, and
* so does any serializer that leaves the wire's {@link Envelope} different
* from the one minted before serialization, or rewrites the semantic op's
* own envelope while running. The envelope is captured before `toJSON` runs
* and compared against both results afterwards, so a stateful serializer
* cannot settle one sequence position while transmitting another. Callers
* settle a rejected op at admission; the original op is never serialized
* again.
*/
function measureWireOp(op) {
	const minted = envelopeOf(op);
	const serialized = stringifyOp(op);
	if ("cause" in serialized) return {
		admitted: false,
		op,
		cause: serialized.cause
	};
	const wire = JSON.parse(serialized.json);
	if (!isWireOp(wire)) return rejected(op, "Operation did not serialize to a wire object");
	if (!sameEnvelope(wire, minted)) return rejected(op, "Operation serialized with a different envelope");
	if (!sameEnvelope(op, minted)) return rejected(op, "Operation changed its envelope while serializing");
	return {
		admitted: true,
		sized: {
			op,
			wire,
			bytes: new TextEncoder().encode(serialized.json).length
		}
	};
}
/**
* Split measured ops into wire batches: order-preserving, at most
* {@link WIRE_MAX_OPS_PER_BATCH} ops and {@link WIRE_MAX_BATCH_BYTES} bytes
* per batch; every non-batchable op (`clear`) is a batch of one. A single op
* larger than the byte cap still ships alone — the host, not the chunker,
* owns rejecting it. Pure arithmetic over sizes measured at admission: it
* cannot throw.
*/
function chunkWireOps(ops) {
	const batches = [];
	let current = [];
	let currentBytes = 0;
	const flush = () => {
		if (current.length > 0) batches.push(current);
		current = [];
		currentBytes = 0;
	};
	for (const sized of ops) {
		if (!isBatchable(sized.op)) {
			flush();
			batches.push([sized]);
			continue;
		}
		const overOps = current.length + 1 > 256;
		const overBytes = current.length > 0 && currentBytes + sized.bytes > 4186112;
		if (overOps || overBytes) flush();
		current.push(sized);
		currentBytes += sized.bytes;
	}
	flush();
	return batches;
}
export { devEvents as A, stampTargetKey as C, DEV_EVENT_KINDS as D, SchemaVersionError as E, CRDT_LOG_LEVELS as F, startCrdtLog as M, stringifyDevEvents as N, clearDevEvents as O, wireLog as P, stampKey as S, NODE_INCARNATION_KEY as T, ROOT_CLOCK_RESERVATIONS as _, hasAppliedOp as a, nodesMap as b, readMeta as c, mint as d, assertReadableSchema as f, OPAQUE_WIDGETS_KEY as g, INTERIOR_ROUTE_TAG as h, appliedOpIds as i, recordDevEvent as j, devEventReplacer as k, readStamps as l, GROW_REQUEST_TAG as m, measureWireOp as n, hasNode as o, readSchemaVersion as p, mintWireOps as r, readGraph as s, chunkWireOps as t, applyOps as u, ROOT_STAMPS as v, writeTarget as w, WIDGET_FORM_KEY as x, linksMap as y };
