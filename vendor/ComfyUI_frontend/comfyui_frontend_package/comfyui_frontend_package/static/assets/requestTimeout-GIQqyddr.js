import "./rolldown-runtime-BRpiWFbD.js";
import { A as uuid, D as union, E as tuple, O as unknown, S as object, T as string, _ as lazy, a as _enum, f as discriminatedUnion, g as intersection, h as int, k as url, l as array, n as bigint, p as email, r as datetime, s as _void, u as boolean, v as literal, w as record, x as number } from "./vendor-zod-D92eNrQO.js";
object({
	workspace_id: string(),
	workspace_name: string()
});
/**
* The auto top-up settings a purchase was accepted with, echoed so checkout and its done state show exactly what turns on. Present only on a purchase sent with auto_top_up.
*/
var zAcceptedAutoTopUpSettings = object({
	monthly_budget_cents: bigint().min(BigInt("-9223372036854775808"), { error: "Invalid value: Expected int64 to be >= -9223372036854775808" }).max(BigInt("9223372036854775807"), { error: "Invalid value: Expected int64 to be <= 9223372036854775807" }),
	monthly_budget_is_default: boolean(),
	target_credits: bigint().min(BigInt("-9223372036854775808"), { error: "Invalid value: Expected int64 to be >= -9223372036854775808" }).max(BigInt("9223372036854775807"), { error: "Invalid value: Expected int64 to be <= 9223372036854775807" }),
	threshold_credits: bigint().min(BigInt("-9223372036854775808"), { error: "Invalid value: Expected int64 to be >= -9223372036854775808" }).max(BigInt("9223372036854775807"), { error: "Invalid value: Expected int64 to be <= 9223372036854775807" })
});
/**
* A person named in an access change.
*/
var zAccessEventPerson = object({
	name: string(),
	user_id: string()
});
/**
* One change to who can access what in the workspace.
*/
var zAccessEvent = object({
	action: string(),
	actor: zAccessEventPerson,
	after: record(string(), unknown()).optional(),
	before: record(string(), unknown()).optional(),
	create_time: datetime(),
	id: uuid(),
	project_id: string().optional(),
	project_name: string().optional(),
	target: zAccessEventPerson.optional()
});
/**
* Where the next page of access changes starts.
*/
var zAccessEventsPagination = object({
	has_more: boolean(),
	next_cursor: string().optional()
});
object({
	blobId: string(),
	filename: string(),
	type: string()
});
object({
	blobId: string(),
	filename: string().optional(),
	type: string()
});
/**
* Acknowledgement that the ask is answered and the parked turn was woken; its continuation streams over the WebSocket. `selected` and `other_text` are the answer committed to the ask row. The first answer wins: when an earlier request already committed one (a retry, or another tab), this carries THAT answer, not the request body, so compare it with what you sent before showing it as the user's choice.
*/
var zAgentAnswerAccepted = object({
	other_text: string().optional(),
	selected: array(string()),
	status: _enum(["answered"])
});
object({
	other_text: string().optional(),
	selected: array(string())
});
/**
* Which card renders an ask. `ask_user` is the generic prompt raised by the ask_user tool. `run_approval` is the run consent card raised when the caller's ask_approval run mode gates a run: exactly the Run and Cancel options, never free text. `paused` is the admission pause card: one Resume option, never free text. `delete_approval` is the delete consent card for nodes the user made: exactly the Delete and Keep options, never free text. The same value is the agent_ask event's `kind`, the message list's `pending_ask.kind`, and an entry of `ask_kinds` on the message POST.
*/
var zAgentAskKind = _enum([
	"ask_user",
	"run_approval",
	"paused",
	"delete_approval"
]);
/**
* One node a `delete_approval` ask names, read from the turn's workflow.
*/
var zAgentAskNodeRef = object({
	id: string(),
	title: string().optional(),
	type: string().optional()
});
var zAgentAskOption = object({
	description: string().optional(),
	id: string(),
	label: string()
});
/**
* How an ask left pending, as stored on the ask row. `answered` means an answer was committed and delivered to the turn; `cancelled` means the turn ended, was stopped, or could not take the answer; `expired` means the ask timed out. There is no "unknown" status: when an answer request fails with a 5xx the client does not know the outcome and should wait for agent_ask_resolved or refetch the thread.
*/
var zAgentAskStatus = _enum([
	"answered",
	"cancelled",
	"expired"
]);
/**
* 409 from the answer route: the ask is no longer pending, or its turn is gone so the answer can never be delivered. `status`, `selected` and `other_text` report the outcome stored on the ask row when the server knows it, with the same rules as the agent_ask_resolved event.
*/
var zAgentAskConflict = object({
	error: string(),
	other_text: string().optional(),
	selected: array(string()).nullish(),
	status: zAgentAskStatus.optional()
});
/**
* The `data` of an agent_ask_resolved WebSocket event: the outcome the server committed to the ask row. Every open tab gets the same frame, including tabs that did not send the answer, so a client reads the answer that won from here and never infers it from what it sent.
*/
var zAgentAskResolvedData = object({
	ask_id: string(),
	message_id: string(),
	other_text: string().optional(),
	selected: array(string()).nullable(),
	status: zAgentAskStatus,
	thread_id: string()
});
/**
* Server-to-client agent_ask_resolved frame on /ws. An ask left pending.
*/
var zAgentAskResolvedFrame = object({
	data: zAgentAskResolvedData,
	type: _enum(["agent_ask_resolved"])
});
var zAgentAttachmentBoundsExceeded = object({
	error: string(),
	limits: object({
		max_item_length: int(),
		max_items: int()
	}),
	overlong_ref: string(),
	received_count: int(),
	type: _enum(["ATTACHMENT_BOUNDS_EXCEEDED"])
});
/**
* One on-demand skill the agent itself ships.
*/
var zAgentBuiltinSkill = object({
	description: string(),
	name: string()
});
/**
* The on-demand skills the agent itself ships, ordered by name.
*/
var zAgentBuiltinSkillListResponse = object({ skills: array(zAgentBuiltinSkill) });
/**
* Acknowledgement that a turn cancellation was requested. Cancellation is asynchronous; the terminal message state (status=error with stop copy) arrives over the WebSocket.
*/
var zAgentCancelAccepted = object({ status: _enum(["cancelling"]) });
object({
	code: _enum(["cancel_not_requested", "cancel_outcome_unknown"]),
	error: string(),
	retryable: boolean()
});
/**
* Consent to the in-app Agent panel. `true` is the only value that can be written — consent is revoked by DELETE, not by writing `false`, so the audit trail records a revocation rather than a value flip.
*/
var zAgentConsentSettingValue = object({
	key: _enum(["Comfy.AgentPanel.ConsentAccepted"]),
	value: literal(true)
});
/**
* The `context` of a `delete_approval` ask: the user-made nodes the agent's delete would remove. The server always lists at least one node, and lists at most 50; any more are counted in `hidden_node_count`, so the card can say how many it did not list.
*/
var zAgentDeleteApprovalContext = object({
	action: _enum(["delete_nodes"]),
	hidden_node_count: int().gte(1).optional(),
	nodes: array(zAgentAskNodeRef).min(1).max(50)
});
/**
* Authoritative snapshot of a workflow's agent draft — a snapshot for recovery and tooling.
*/
var zAgentDraftSnapshot = object({
	content: record(string(), unknown()),
	version: int()
});
/**
* Error body authored by the comfy-agent service and proxied verbatim through ingest. Errors raised by ingest itself (authentication, an unreachable agent service) use the standard ErrorResponse shape instead.
*/
var zAgentError = object({
	code: string().optional(),
	error: string(),
	kind: _enum(["unauthenticated", "not_provisioned"]).optional()
});
/**
* The `data` of an agent_extension_changed WebSocket event. The local agent sends it after turning a custom node pack on or off, or removing it. The change is already on disk; dropping the event loses only the informational card.
*/
var zAgentExtensionChangedData = object({
	action: _enum([
		"enabled",
		"disabled",
		"removed"
	]),
	agent_created: boolean(),
	message_id: string(),
	pack: string().min(1),
	restart_required: boolean(),
	thread_id: string()
});
object({
	data: zAgentExtensionChangedData,
	type: _enum(["agent_extension_changed"])
});
/**
* The (workspace, user) the agent service attributes the caller's requests to.
*/
var zAgentIdentity = object({
	user_id: string(),
	workspace_id: string()
});
object({
	error: object({
		message: string(),
		reason: string().optional(),
		type: string()
	}),
	type: _enum(["error"])
});
object({ error: object({
	code: string().nullish(),
	message: string(),
	type: string()
}) });
/**
* The model for this send. With `option_id` it is a selection's `send` object from GET /api/agent/features, posted verbatim; without it, an exact model id (an eval or a script). Unknown properties are refused with 400 so a newer intent is never silently ignored by an older server. The role name `title` is refused with 422 `model_unavailable`.
*/
var zAgentModelSelection = object({
	model_id: string().regex(/^[A-Za-z0-9][A-Za-z0-9._:\/-]{0,127}$/),
	option_id: string().optional()
});
/**
* One entry of the model control.
*/
var zAgentFeatureSelection = object({
	cost_tier: int().optional(),
	description: string().optional(),
	group: string().optional(),
	id: string(),
	kind: string().optional(),
	label: string(),
	model_label: string().optional(),
	send: zAgentModelSelection,
	show_model: boolean().optional()
});
/**
* The model selections a caller may be shown (GET /api/agent/features). Clients ignore keys they do not know; more are added over time. It never carries an internal model configuration name or a profile revision.
*/
var zAgentFeatures = object({
	default_selection: string().optional(),
	enabled: boolean(),
	groups: array(object({
		id: string(),
		label: string()
	})).optional(),
	selected: object({
		selection: string(),
		source: string().optional()
	}).optional(),
	selections: array(zAgentFeatureSelection).optional()
});
/**
* The immutable model selection receipt for an accepted exact-id turn (a `model_selection` with no `option_id`); no other send gets one.
*/
var zAgentModelReceipt = object({
	contract: _enum(["v1"]),
	model_id: string().regex(/^[A-Za-z0-9][A-Za-z0-9._:\/-]{0,127}$/),
	requested: zAgentModelSelection.nullable(),
	source: _enum(["request", "deployment_default"]),
	strategy: _enum(["anthropic"]),
	wire: _enum([
		"anthropic_messages",
		"openai_chat",
		"openai_responses"
	])
});
var zAgentModelSelectionDisabled = zAgentError.and(object({ code: _enum(["model_selection_disabled"]) }));
/**
* The selection a model-selection save committed.
*/
var zAgentModelSelectionSaved = object({ selection: string() });
var zAgentModelUnavailable = zAgentError.and(object({ code: _enum(["model_unavailable"]) }));
/**
* The `context` of a `paused` ask.
*/
var zAgentPausedContext = object({
	message: string(),
	reason: string(),
	recheck_after_seconds: int()
});
/**
* The fields every pending ask carries, whatever its kind.
*/
var zAgentPendingAskBase = object({
	allow_other: boolean(),
	ask_id: string(),
	expires_at: datetime().optional(),
	kind: zAgentAskKind,
	max_selections: int(),
	message_id: string(),
	min_selections: int(),
	options: array(zAgentAskOption),
	prompt: string()
});
/**
* A pending `ask_user` prompt. It carries no context.
*/
var zAgentPendingAskUser = zAgentPendingAskBase.and(object({ kind: _enum(["ask_user"]) }));
/**
* A pending `delete_approval` consent card.
*/
var zAgentPendingDeleteApproval = zAgentPendingAskBase.and(object({
	context: zAgentDeleteApprovalContext,
	kind: _enum(["delete_approval"])
}));
/**
* A pending `paused` admission card.
*/
var zAgentPendingPaused = zAgentPendingAskBase.and(object({
	context: zAgentPausedContext,
	kind: _enum(["paused"])
}));
object({
	ask_kinds: array(zAgentAskKind).optional(),
	attachments: array(string().max(256)).max(25).optional(),
	canvas_selection: record(string(), unknown()).optional(),
	client_id: string().optional(),
	client_message_id: string().max(128).optional(),
	client_version: string().optional(),
	content: string(),
	current_tab: string().optional(),
	current_tab_unbound: boolean().optional(),
	draft: object({ content: record(string(), unknown()).optional() }).optional(),
	model_selection: zAgentModelSelection.optional(),
	open_tabs: array(object({
		name: string().optional(),
		workflow_id: string()
	})).optional(),
	selection: record(string(), unknown()).optional(),
	workflow_id: string().optional(),
	workflow_references: array(object({
		name: string().optional(),
		workflow_id: string()
	})).optional()
});
/**
* User-by-workspace assignment for the proactive greeting experiment.
*/
var zAgentProactiveGreetingAssignment = object({
	group_key: string().min(1),
	user_id: string().min(1),
	variant: _enum([
		"control",
		"generic",
		"canvas-prefill",
		"canvas-only"
	]),
	workspace_id: string().min(1)
});
/**
* Attachment extensions the agent can only describe from metadata. A subset of the containers
* ingest sorts into a load node's video/audio lists: that categoriser also accepts .wmv, .flv,
* .aac and .wma, which the agreed attachment list rejects.
*
*/
var zAgentProbeableAttachmentExtension = _enum([
	".mp4",
	".webm",
	".mov",
	".m4v",
	".avi",
	".mkv",
	".mp3",
	".wav",
	".ogg",
	".opus",
	".flac",
	".m4a"
]);
/**
* Attachment extensions whose contents the agent reads verbatim, with read_asset. The bytes
* are decoded as UTF-8 and returned as text, bounded and truncation-marked.
*
* This tier describes CONTENT ACCESS only and says nothing about whether the file can be
* wired into a graph. Those are separate questions, so a format becoming a node input later
* does not move it out of this tier.
*
* .svg is here rather than with the images because it is XML: view_asset cannot decode it,
* but its markup is exactly what a caller would want read.
*
*/
var zAgentReadableAttachmentExtension = _enum([
	".md",
	".markdown",
	".txt",
	".json",
	".csv",
	".yaml",
	".yml",
	".xml",
	".log",
	".svg"
]);
/**
* Attachment extensions the agent cannot open but wires into a load node by filename. The 3D
* models go into Load3D's model_file widget and are exactly the set Load3D accepts
* (comfy_extras/nodes_load_3d.py); .usdz is absent from both lists, so it is not an exclusion
* this tier makes. .exr goes into LoadImage's image widget: ComfyUI core v0.40.0 registers it
* as an image type, but it is HDR, so view_asset cannot decode it and it is not on the view
* tier.
*
*/
var zAgentReferenceAttachmentExtension = _enum([
	".glb",
	".obj",
	".fbx",
	".gltf",
	".stl",
	".ply",
	".spz",
	".splat",
	".ksplat",
	".exr"
]);
/**
* Attachment extensions that are accepted so a user can keep them beside a workflow, and
* nothing more — the agent can neither read the contents nor wire the file in.
*
* .avif is the only one: it is an image the turn cannot decode (no registry entry, so
* view_asset would fail) and it is not text, so read_asset would return mojibake. It stays
* accepted because it was attachable before the policy existed.
*
*/
var zAgentRetainedAttachmentExtension = _enum([".avif"]);
/**
* The `context` of a `run_approval` ask. It names the workflow and, for cards opened by content-binding builds, the exact canonical graph the user approved. Older in-flight cards may omit graph_binding; consumers must preserve that explicit legacy compatibility case.
*/
var zAgentRunApprovalContext = object({
	doc_seq: bigint().gte(BigInt(1)).max(BigInt("9223372036854775807"), { error: "Invalid value: Expected int64 to be <= 9223372036854775807" }).optional(),
	graph_binding: _enum([
		"sha256",
		"identity_only",
		"unavailable"
	]).optional(),
	graph_sha256: string().regex(/^[0-9a-f]{64}$/).optional(),
	workflow_id: string(),
	workflow_name: string().optional()
});
/**
* A pending `run_approval` consent card.
*/
var zAgentPendingRunApproval = zAgentPendingAskBase.and(object({
	context: zAgentRunApprovalContext,
	kind: _enum(["run_approval"])
}));
/**
* An unanswered ask attached to its assistant message, so a reload rehydrates the prompt from the ROW rather than from the agent_ask WebSocket event the client missed. Present only while the ask is pending; answer it via POST /agent/threads/{id}/asks/{ask_id}/answer. Discriminated on `kind`: narrowing on it gives the kind's `context` schema. The agent_ask WebSocket event's `data` is this same shape plus `thread_id`.
*/
var zAgentPendingAsk = union([
	object({ kind: literal("ask_user") }).and(zAgentPendingAskUser),
	object({ kind: literal("run_approval") }).and(zAgentPendingRunApproval),
	object({ kind: literal("paused") }).and(zAgentPendingPaused),
	object({ kind: literal("delete_approval") }).and(zAgentPendingDeleteApproval)
]);
/**
* Server-to-client agent_ask frame on /ws. A turn is parked on this ask.
*/
var zAgentAskFrame = object({
	data: zAgentPendingAsk.and(object({ thread_id: string() })),
	type: _enum(["agent_ask"])
});
union([zAgentAskFrame, zAgentAskResolvedFrame]);
/**
* How the agent may spend the caller's credits by running workflows from chat. The saved choice, or the default (ask_approval, no limit) for a caller who never chose.
*/
var zAgentRunMode = object({
	credit_limit: int().gte(1).lte(2147483647).nullable(),
	mode: _enum([
		"ask_approval",
		"auto",
		"auto_limited"
	])
});
object({
	credit_limit: int().gte(1).lte(2147483647).nullish(),
	mode: _enum([
		"ask_approval",
		"auto",
		"auto_limited"
	])
});
/**
* One of the caller's user-authored skill packs.
*/
var zAgentSkill = object({
	body: string(),
	body_hash: string(),
	created_at: string(),
	description: string(),
	id: string(),
	name: string(),
	updated_at: string()
});
/**
* The caller's skill packs, ordered by name.
*/
var zAgentSkillListResponse = object({ skills: array(zAgentSkill) });
object({
	always: boolean().optional().default(false),
	body: string(),
	description: string().max(1024),
	name: string().max(64).regex(/^[A-Za-z0-9._-]*[A-Za-z0-9_-][A-Za-z0-9._-]*$/)
});
/**
* One model round's thinking as persisted on an assistant message's content.thinking (services/agent/internal/loop.persistedThinking): the round's reasoning text, then its narration, scrubbed exactly as the live agent_thinking frames were. Display data only.
*/
var zAgentThinkingEntry = object({
	text: string(),
	tool_call_id: string().optional(),
	truncated: boolean().optional()
});
object({ workflow_id: string().optional() });
object({ thread_id: string() });
/**
* One agent thread row for the history sidebar.
*/
var zAgentThreadSummary = object({
	created_at: string(),
	id: string(),
	last_message_at: string(),
	message_count: int().gte(0),
	preview: string(),
	status: _enum(["active", "archived"]),
	title: string(),
	updated_at: string(),
	workflow_id: string()
});
/**
* The `data` of an agent_tool_call WebSocket event: one tool invocation's lifecycle. Mirrors `$defs.agent_tool_call.data` in services/agent/api/agent_events.schema.json, which also states the presence rules: the document correlation fields appear only on a terminal (success or error) frame, workflow_id and op_ids appear together, doc_seq and doc_lineage_seq appear together and only with both of them, and job_id and job_workflow_id appear together only on a terminal run frame when a job was submitted. This schema leaves those rules out on purpose. A oneOf over closed variants could express them, but it would turn the generated frontend type into a union the consumer cannot extend field by field. The producer enforces them instead: the Publisher omits incomplete correlation, and TestToolCallEmissionsSatisfyBothContracts validates every emitted shape against the canonical schema. Consumers treat correlation as advisory and use it only when workflow_id and op_ids are both present on a terminal frame. TestToolCallFrameMatchesContract holds the two definitions to the same fields and constraints.
*/
var zAgentToolCallData = object({
	doc_lineage_seq: int().gte(1).optional(),
	doc_seq: int().gte(1).optional(),
	download: string().min(1).max(255).regex(/^[^\x00\n\r\t]+$/).optional(),
	duration_ms: int().optional(),
	error_code: string().optional(),
	job_id: string().min(1).max(128).regex(/^[^\x00\n\r\t]+$/).optional(),
	job_workflow_id: string().min(1).optional(),
	message_id: string(),
	op_ids: array(string().min(1).max(128).regex(/^[^\x00\n\r\t]+$/)).min(1).max(256).optional(),
	skill: string().optional(),
	status: _enum([
		"running",
		"success",
		"error"
	]),
	thread_id: string(),
	tool_call_id: string(),
	tool_name: string(),
	workflow_id: string().min(1).optional()
});
object({
	data: zAgentToolCallData,
	type: _enum(["agent_tool_call"])
});
/**
* Acknowledgement that a turn was accepted. The agent runs asynchronously; output streams over the WebSocket (agent_message_delta, agent_tool_call, agent_message_done); canvas edits arrive as doc_update frames. `model_selection`, the receipt, answers an exact-id request (a `model_selection` with no `option_id`, as an eval sends) and nothing else: the 202 for a send with no `model_selection`, or with an `option_id` (a selection from GET /api/agent/features), has no `model_selection` key. A client that sent an exact-id request must treat a missing receipt as selection not applied (a backend that predates the contract). The frontend needs no receipt: the next features read shows the thread's selection.
*/
var zAgentTurnAccepted = object({
	message_id: string(),
	model_selection: zAgentModelReceipt.optional(),
	thread_id: string()
});
/**
* Present on agent_message_done only when the model service refused the turn. Mirrors `$defs.agent_message_done.data.refusal` in services/agent/api/agent_events.schema.json, which states the full rendering rules. Absence must not be read as the account having credit.
*/
var zAgentTurnRefusal = object({
	can_add_credit: boolean(),
	kind: _enum([
		"no_funds",
		"manual_block",
		"payment_required",
		"auth",
		"rate_limit"
	]),
	reason: string().optional()
});
/**
* Usage of a completed turn, as carried on agent_message_done. Mirrors `$defs.agent_message_done.data.usage` in services/agent/api/agent_events.schema.json; TestMessageDoneFrameMatchesContract holds the two definitions to the same fields and constraints. charge_micro_usd appears only when the server durably captured priced billing for at least one round. It is the exact charge in millionths of a US dollar; clients convert that denomination to catalog credits for display and must not read its absence as a zero charge. On a local-agent turn it is the proxy-reported lower bound, and priced_rounds / unpriced_rounds count the rounds that did and did not report a price.
*/
var zAgentTurnUsage = object({
	cache_creation_input_tokens: int().gte(0),
	cache_read_input_tokens: int().gte(0),
	charge_micro_usd: int().gte(1).optional(),
	input_tokens: int().gte(0),
	output_tokens: int().gte(0),
	priced_rounds: int().gte(0).optional(),
	total_tokens: int().gte(0),
	unpriced_rounds: int().gte(0).optional()
});
/**
* The `data` of an agent_message_done WebSocket event: the assistant message is complete. Mirrors `$defs.agent_message_done.data` in services/agent/api/agent_events.schema.json.
*/
var zAgentMessageDoneData = object({
	message_id: string(),
	refusal: zAgentTurnRefusal.optional(),
	thread_id: string(),
	usage: zAgentTurnUsage.nullable()
});
object({
	data: zAgentMessageDoneData,
	type: _enum(["agent_message_done"])
});
var zAgentUsageStatusResponse = object({
	has_used_agent: boolean(),
	scope: _enum(["local_installation"]).optional()
});
/**
* Attachment extensions whose content the model can see: the raster formats Go's image
* package decodes, plus HEIC/HEIF stills (iPhone photos), which view_asset converts to JPEG
* first. view_asset always re-encodes to PNG or JPEG, so the provider's own four-type image
* allowlist is satisfied by construction rather than by matching this list.
*
*/
var zAgentViewableAttachmentExtension = _enum([
	".png",
	".jpg",
	".jpeg",
	".gif",
	".webp",
	".bmp",
	".tif",
	".tiff",
	".heic",
	".heif"
]);
/**
* Every extension the agent accepts as an attachment, grouped by what it can actually DO with
* one. The grouping is the point: the tiers differ sharply, and a client that renders them as
* one flat "supported files" list tells the user something false (PM-1855).
*
* - `view`: the model sees the content. view_asset decodes the still (converting HEIC/HEIF to
* JPEG first) and re-encodes it as PNG/JPEG into the turn, so the model reasons about actual
* pixels.
* - `probe`: metadata only. probe_media reports duration, resolution, frame rate and codecs;
* nothing in the model's input can carry a clip, so the CONTENT stays unreadable. Seeing a
* video means cutting a frame out with process_media and viewing that.
* - `reference`: the agent knows what the file is, with its kind and id, and wires its
* filename into the load node that takes it: a 3D model into a Load3D node's model_file
* widget, an .exr into a LoadImage node's image widget. No tool opens the file itself: the
* cloud turn registers neither a shell nor a file-read tool, by design, as it is a shared
* multi-tenant pod, and view_asset cannot decode an EXR.
* - `read`: the agent reads the contents verbatim with read_asset — UTF-8 decoded, bounded
* and truncation-marked. The tier describes CONTENT ACCESS only; whether the file can also
* be wired into a graph is a separate axis, so a format gaining an upload-backed node input
* later stays in this tier.
* - `retain`: the file is attached and nothing more — neither readable nor wirable. Only
* .avif, which the turn cannot decode as an image and is not text.
*
* The union of the five arrays is the accepted list. Anything absent is rejected.
*
*/
var zAgentAttachmentPolicy = object({
	probe: array(zAgentProbeableAttachmentExtension),
	read: array(zAgentReadableAttachmentExtension),
	reference: array(zAgentReferenceAttachmentExtension),
	retain: array(zAgentRetainedAttachmentExtension),
	view: array(zAgentViewableAttachmentExtension)
});
/**
* 422 body when a posted attachment's extension is outside the accepted list. It carries the
* policy rather than only an error string so a client never has to hardcode the list to
* explain the refusal — the same reason the list is expressed as enums the frontend generates
* its types from.
*
*/
var zAgentAttachmentRejected = object({
	accepted: zAgentAttachmentPolicy,
	error: string(),
	rejected: array(string()),
	rejected_count: int(),
	type: _enum(["ATTACHMENT_TYPE_NOT_ACCEPTED"])
});
discriminatedUnion("type", [zAgentAttachmentRejected.extend({ type: literal("ATTACHMENT_TYPE_NOT_ACCEPTED") }), zAgentAttachmentBoundsExceeded.extend({ type: literal("ATTACHMENT_BOUNDS_EXCEEDED") })]);
/**
* Represents a user-owned asset (image, video, or other generated output).
*/
var zAsset = object({
	blocked_by_model_policy: boolean().optional(),
	created_at: datetime(),
	display_name: string().nullish(),
	file_path: string().nullish(),
	hash: string().regex(/^blake3:[a-f0-9]{64}$/).optional(),
	id: uuid(),
	is_immutable: boolean().optional(),
	job_id: uuid().nullish(),
	last_access_time: datetime().optional(),
	loader_path: string().nullish(),
	metadata: record(string(), unknown()).readonly().optional(),
	mime_type: string().optional(),
	name: string(),
	preview_id: uuid().nullish(),
	preview_url: url().optional(),
	project_id: string().optional(),
	short_url: string().nullish(),
	size: bigint().min(BigInt("-9223372036854775808"), { error: "Invalid value: Expected int64 to be >= -9223372036854775808" }).max(BigInt("9223372036854775807"), { error: "Invalid value: Expected int64 to be <= 9223372036854775807" }).optional(),
	tags: array(string()).optional(),
	updated_at: datetime(),
	user_metadata: record(string(), unknown()).optional()
});
/**
* Response returned when a new asset is successfully created.
*/
var zAssetCreated = zAsset.and(object({ created_new: boolean() }));
/**
* Acknowledgement of an async asset download task; clients poll GET /api/tasks/{task_id} for status.
*/
var zAssetDownloadResponse = object({
	message: string().optional(),
	status: _enum([
		"created",
		"running",
		"completed",
		"failed",
		"cancelled"
	]),
	task_id: uuid()
});
/**
* Lightweight asset reference used in workflow publishing payloads.
*/
var zAssetInfo = object({
	id: string(),
	in_library: boolean(),
	model: boolean(),
	name: string(),
	preview_url: string(),
	public: boolean(),
	storage_url: string()
});
object({ tag_counts: record(string(), int()) });
/**
* Response returned when an existing asset is successfully updated.
*/
var zAssetUpdated = object({
	display_name: string().nullish(),
	file_path: string().nullish(),
	hash: string().regex(/^blake3:[a-f0-9]{64}$/).optional(),
	id: uuid(),
	job_id: uuid().nullish(),
	loader_path: string().nullish(),
	mime_type: string().optional(),
	name: string().optional(),
	tags: array(string()).optional(),
	updated_at: datetime(),
	user_metadata: record(string(), unknown()).optional()
});
/**
* 403 for a credential the route does not take. `accepted` names the ones it does, as `WWW-Authenticate` does.
*/
var zAuthTypeNotAllowedError = object({
	accepted: array(string()),
	error: object({
		message: string(),
		type: _enum(["auth_type_not_allowed"])
	})
});
object({
	code: string(),
	message: string(),
	organization_id: string().optional(),
	start_url: string().optional()
});
object({
	email: string().max(320),
	password: string().max(4096).optional()
});
object({
	expires_in: int().optional(),
	method: _enum([
		"sso",
		"password",
		"session",
		"firebase"
	]),
	organization_name: string().optional(),
	start_url: string().optional()
});
/**
* Expiry of the default card. Carries no identifier.
*/
var zAutoReloadCardExpiry = object({
	expired: boolean(),
	month: int().gte(1).lte(12),
	year: int().gte(1e3).lte(9999)
});
/**
* Display facts about a declined payment method. Carries no identifier.
*/
var zAutoReloadDeclinedPaymentMethod = object({
	brand: string().nullable(),
	last4: string().nullable(),
	type: string()
});
object({
	balance_after_credits: bigint().min(BigInt("-9223372036854775808"), { error: "Invalid value: Expected int64 to be >= -9223372036854775808" }).max(BigInt("9223372036854775807"), { error: "Invalid value: Expected int64 to be <= 9223372036854775807" }).nullish(),
	capped: boolean().optional(),
	charge_cents: bigint().min(BigInt("-9223372036854775808"), { error: "Invalid value: Expected int64 to be >= -9223372036854775808" }).max(BigInt("9223372036854775807"), { error: "Invalid value: Expected int64 to be <= 9223372036854775807" }).nullable(),
	charge_credits: bigint().min(BigInt("-9223372036854775808"), { error: "Invalid value: Expected int64 to be >= -9223372036854775808" }).max(BigInt("9223372036854775807"), { error: "Invalid value: Expected int64 to be <= 9223372036854775807" }).nullable(),
	charges_now: boolean(),
	monthly_budget_remaining_cents: bigint().min(BigInt("-9223372036854775808"), { error: "Invalid value: Expected int64 to be >= -9223372036854775808" }).max(BigInt("9223372036854775807"), { error: "Invalid value: Expected int64 to be <= 9223372036854775807" }).optional(),
	not_charging_reason: _enum([
		"above_threshold",
		"monthly_budget",
		"paused_by_decline"
	]).nullable()
});
/**
* billing-api's automatic top-up settings, server prices and automatic
* spend this cycle, passed through unchanged. Credits are whole credits;
* amounts are US cents. When `configured` is false, `enabled` is false
* and the other setting fields are null.
*
*/
var zAutoReloadSettings = object({
	auto_top_up_conflict: boolean(),
	card_expiring_soon: boolean().nullish(),
	card_expiry: zAutoReloadCardExpiry.nullable(),
	configured: boolean(),
	cycle_resets_at: datetime().nullable(),
	declined_payment_method: zAutoReloadDeclinedPaymentMethod.nullable(),
	disabled_reason: string().nullable(),
	enabled: boolean(),
	last_failure_at: datetime().nullable(),
	last_failure_reason: string().nullable(),
	max_monthly_budget_cents: bigint().min(BigInt("-9223372036854775808"), { error: "Invalid value: Expected int64 to be >= -9223372036854775808" }).max(BigInt("9223372036854775807"), { error: "Invalid value: Expected int64 to be <= 9223372036854775807" }),
	max_reload_credits: bigint().min(BigInt("-9223372036854775808"), { error: "Invalid value: Expected int64 to be >= -9223372036854775808" }).max(BigInt("9223372036854775807"), { error: "Invalid value: Expected int64 to be <= 9223372036854775807" }).nullable(),
	min_reload_credits: bigint().min(BigInt("-9223372036854775808"), { error: "Invalid value: Expected int64 to be >= -9223372036854775808" }).max(BigInt("9223372036854775807"), { error: "Invalid value: Expected int64 to be <= 9223372036854775807" }),
	monthly_budget_cents: bigint().min(BigInt("-9223372036854775808"), { error: "Invalid value: Expected int64 to be >= -9223372036854775808" }).max(BigInt("9223372036854775807"), { error: "Invalid value: Expected int64 to be <= 9223372036854775807" }).nullable(),
	monthly_budget_is_default: boolean(),
	paused_by_budget: boolean(),
	paused_by_budget_remainder: boolean(),
	paused_by_decline: boolean(),
	reload_amount_cents: bigint().min(BigInt("-9223372036854775808"), { error: "Invalid value: Expected int64 to be >= -9223372036854775808" }).max(BigInt("9223372036854775807"), { error: "Invalid value: Expected int64 to be <= 9223372036854775807" }).nullable(),
	reload_credits: bigint().min(BigInt("-9223372036854775808"), { error: "Invalid value: Expected int64 to be >= -9223372036854775808" }).max(BigInt("9223372036854775807"), { error: "Invalid value: Expected int64 to be <= 9223372036854775807" }).nullable(),
	spent_this_cycle_cents: bigint().min(BigInt("-9223372036854775808"), { error: "Invalid value: Expected int64 to be >= -9223372036854775808" }).max(BigInt("9223372036854775807"), { error: "Invalid value: Expected int64 to be <= 9223372036854775807" }),
	status: _enum([
		"failed",
		"off",
		"on_hold",
		"paused_by_budget",
		"on"
	]),
	target_credits: bigint().min(BigInt("-9223372036854775808"), { error: "Invalid value: Expected int64 to be >= -9223372036854775808" }).max(BigInt("9223372036854775807"), { error: "Invalid value: Expected int64 to be <= 9223372036854775807" }).nullable(),
	threshold_credits: bigint().min(BigInt("-9223372036854775808"), { error: "Invalid value: Expected int64 to be >= -9223372036854775808" }).max(BigInt("9223372036854775807"), { error: "Invalid value: Expected int64 to be <= 9223372036854775807" }).nullable()
});
object({
	enabled: boolean(),
	monthly_budget_cents: bigint().min(BigInt("-9223372036854775808"), { error: "Invalid value: Expected int64 to be >= -9223372036854775808" }).max(BigInt("9223372036854775807"), { error: "Invalid value: Expected int64 to be <= 9223372036854775807" }).nullable(),
	reload_credits: bigint().min(BigInt("-9223372036854775808"), { error: "Invalid value: Expected int64 to be >= -9223372036854775808" }).max(BigInt("9223372036854775807"), { error: "Invalid value: Expected int64 to be <= 9223372036854775807" }).optional(),
	target_credits: bigint().min(BigInt("-9223372036854775808"), { error: "Invalid value: Expected int64 to be >= -9223372036854775808" }).max(BigInt("9223372036854775807"), { error: "Invalid value: Expected int64 to be <= 9223372036854775807" }).optional(),
	threshold_credits: bigint().min(BigInt("-9223372036854775808"), { error: "Invalid value: Expected int64 to be >= -9223372036854775808" }).max(BigInt("9223372036854775807"), { error: "Invalid value: Expected int64 to be <= 9223372036854775807" })
});
/**
* Did auto top-up turn on with a purchase sent with auto_top_up; absent otherwise, so absence is not "off". pending: payment or activation has not finished; keep polling. on: on with auto_top_up's settings. failed: payment and credits stand but auto top-up did not turn on; send the owner to set it up in Billing. not_attempted: the payment did not succeed (or the checkout expired). Not the current status; read GET /api/billing/auto-reload.
*/
var zAutoTopUpActivation = _enum([
	"pending",
	"on",
	"failed",
	"not_attempted"
]);
/**
* Only when auto_top_up_activation is failed. An auto_top_up_setup reason (GET /api/billing/capabilities) or activation_error. For support and analytics, not copy.
*/
var zAutoTopUpActivationReason = string();
/**
* Read-only auto top-up display for non-owner workspace members. Omitted when unavailable, hidden, or unsupported by an older server; keep the member discoverability notice as the fallback. Never grants management access and contains no limit amounts, spending or payment details.
*/
var zAutoTopUpMemberView = object({
	cycle_resets_at: datetime().nullable(),
	disabled_reason: _enum(["consecutive_declines"]).optional(),
	monthly_budget_is_default: boolean(),
	status: _enum([
		"off",
		"on",
		"on_hold",
		"paused_by_budget",
		"failed"
	]),
	target_credits: bigint().min(BigInt("-9223372036854775808"), { error: "Invalid value: Expected int64 to be >= -9223372036854775808" }).max(BigInt("9223372036854775807"), { error: "Invalid value: Expected int64 to be <= 9223372036854775807" }).nullable(),
	threshold_credits: bigint().min(BigInt("-9223372036854775808"), { error: "Invalid value: Expected int64 to be >= -9223372036854775808" }).max(BigInt("9223372036854775807"), { error: "Invalid value: Expected int64 to be <= 9223372036854775807" }).nullable()
});
/**
* Recorded account setup guidance, separate from owner authority in
* can_manage_auto_top_up. Frozen prevents enabling/editing; unavailable
* means setup is not available. Owner read/disable authority remains separate.
* These states do not determine surface visibility. Unified billing settings
* show the auto top-up card only when capabilities.can_view_auto_top_up is
* true. Paused or payment-failed billing hides it; the manual-purchase
* switch does not.
* Ready does not authorize a charge or guarantee an off-session payment method.
* This fact ignores saved consent and monthly budget. An absent fact is unknown.
*
*/
var zAutoTopUpSetup = object({
	reason: _enum([
		"workspace_deleted",
		"workspace_blocked",
		"billing_not_provisioned",
		"billing_rail_not_supported",
		"billing_status_unrecognized",
		"payment_past_due",
		"billing_paused",
		"billing_awaiting_payment_method",
		"billing_payment_pending",
		"subscription_tier_unrecognized",
		"subscription_status_unrecognized",
		"subscription_state_unknown",
		"billing_operation_parked",
		"default_payment_method_missing",
		"default_payment_method_unsupported",
		"creator_only_provisioning"
	]).optional(),
	state: _enum([
		"ready",
		"frozen",
		"unavailable"
	])
});
/**
* A billing address for a company Stripe customer. city and postal_code
* are optional because some countries (e.g. Hong Kong, the UAE, Panama)
* have no postal code and are not collected for them; Stripe validates
* what a given country actually requires.
*
*/
var zBillingAddress = object({
	city: string().optional(),
	country: string(),
	line1: string(),
	line2: string().optional(),
	postal_code: string().optional(),
	state: string().optional()
});
/**
* Conservative UI guidance. These values do not authorize billing writes;
* each write endpoint independently enforces its permission policy.
*
* Each field answers one UI question for the authenticated user in the
* authenticated workspace. Render each as received and never combine fields
* into a new decision. False without a matching key in denied_reasons means no
* recognised explanation, not necessarily a refusal. A field is never
* per-surface: one value serves every screen. The plan-lifecycle fields
* (can_subscribe_self_serve, can_cancel, can_reactivate,
* can_revert_scheduled_change) require the workspace's creator only when the
* rollout mode is not `owner`; every other owner-level field stays open to
* every owner.
*
* When the deployment has billing disabled, this endpoint answers without
* consulting billing-api: can_top_up is true; can_view_workspace_usage
* follows the same rule as with billing enabled; can_manage_members,
* can_invite_members, can_manage_subscription, can_manage_auto_top_up and
* can_view_auto_top_up follow the owner role, and
* can_view_auto_top_up_member_notice is true for a non-owner. Other billing-action fields are false. These role
* facts do not promise that billing endpoints are available.
*
*/
var zBillingCapabilities = object({
	can_cancel: boolean(),
	can_change_seats: boolean(),
	can_delete_workspace: boolean(),
	can_downgrade_to_personal: boolean(),
	can_edit_workspace: boolean(),
	can_invite_members: boolean(),
	can_leave_workspace: boolean(),
	can_manage_auto_top_up: boolean(),
	can_manage_billing: boolean(),
	can_manage_members: boolean(),
	can_manage_partner_node_access: boolean(),
	can_manage_subscription: boolean(),
	can_open_plans: boolean(),
	can_reactivate: boolean(),
	can_revert_scheduled_change: boolean(),
	can_run_workflows: boolean(),
	can_set_budgets: boolean(),
	can_set_hard_caps: boolean(),
	can_subscribe_self_serve: boolean(),
	can_top_up: boolean(),
	can_upgrade: boolean(),
	can_view_auto_top_up: boolean(),
	can_view_auto_top_up_member_notice: boolean(),
	can_view_own_usage: boolean().optional(),
	can_view_pending_invites: boolean(),
	can_view_team_usage: boolean(),
	can_view_unallocated_usage: boolean(),
	can_view_workspace_usage: boolean()
});
/**
* Why a capability resolved false, keyed by the capability. The value
* names the policy branch that decided, not customer-facing wording: the
* client owns the message.
*
* How to read this: render each capability from `capabilities` as received, and
* use a reason only to explain a capability that is false. Never recombine
* capabilities or reasons into a new decision, and never derive a reason from
* tier, role, status or plan slug. A missing reason is not a grant. A refused
* capability usually has a key here naming the branch that refused it. A false
* capability with no matching key is an unexplained refusal: no recognised
* explanation, still false. A true capability never has a key.
* Within a key the values are listed in the order the resolver reaches them,
* and the first one reached is the one reported. Capabilities are UI guidance,
* not authorization: the write endpoints decide.
*
* The invariant runs one way only. **Presence implies refusal**: a key is
* present only alongside `capabilities.<key> == false`, reconciled before
* the response is built, so a reason never accompanies a granted
* capability. **Absence implies nothing**: on a false capability it
* means no recognised explanation, and on a true capability it is the
* expected state. Consult `capabilities`, which stays authoritative for what
* the client may offer.
*
* A key is absent for a refused capability whenever this service is
* talking to a billing-api that predates the field, and whenever it drops
* a reason it does not recognise rather than forwarding a value outside
* the enum below. Both are supported states, so a client must never infer
* a capability's value from a missing reason -- only from `capabilities`.
*
* This endpoint omits the entire `denied_reasons` object when no recognised
* reason survives. The billing-api endpoint may emit `{}` for the same
* logical state, so object presence must not be used to detect support.
*
*/
var zBillingCapabilityDenials = object({
	can_cancel: _enum([
		"not_a_member",
		"not_workspace_owner",
		"not_original_owner",
		"free_plan",
		"no_subscription",
		"tier_not_self_serve",
		"billing_operation_in_progress",
		"billing_operation_parked",
		"cancellation_scheduled",
		"subscription_ended",
		"subscription_not_started",
		"subscription_status_unrecognized"
	]).optional(),
	can_change_seats: _enum([
		"not_a_member",
		"not_workspace_owner",
		"no_subscription",
		"tier_not_self_serve",
		"subscription_ended",
		"subscription_not_started",
		"subscription_status_unrecognized"
	]).optional(),
	can_delete_workspace: _enum([
		"not_a_member",
		"sales_managed_plan",
		"not_workspace_owner",
		"not_original_owner",
		"workspace_sso_attached",
		"personal_workspace",
		"billing_operation_in_progress",
		"billing_operation_parked",
		"plan_not_ended",
		"plan_ending"
	]).optional(),
	can_downgrade_to_personal: _enum([
		"not_a_member",
		"not_workspace_owner",
		"not_original_owner",
		"no_subscription",
		"tier_not_self_serve",
		"subscription_change_in_progress",
		"subscription_ended",
		"subscription_not_started",
		"subscription_status_unrecognized",
		"rollout_disabled"
	]).optional(),
	can_edit_workspace: _enum(["not_a_member", "not_workspace_owner"]).optional(),
	can_invite_members: _enum([
		"not_a_member",
		"not_workspace_owner",
		"invite_capacity_reached"
	]).optional(),
	can_leave_workspace: _enum([
		"not_a_member",
		"membership_managed_by_directory",
		"personal_workspace_creator",
		"workspace_creator",
		"only_owner"
	]).optional(),
	can_manage_auto_top_up: _enum(["not_a_member", "not_workspace_owner"]).optional(),
	can_manage_billing: _enum([
		"not_a_member",
		"not_workspace_owner",
		"creator_only_provisioning"
	]).optional(),
	can_manage_members: _enum(["not_a_member", "not_workspace_owner"]).optional(),
	can_manage_partner_node_access: _enum([
		"not_a_member",
		"not_workspace_owner",
		"partner_governance_not_entitled"
	]).optional(),
	can_manage_subscription: _enum(["not_a_member", "not_workspace_owner"]).optional(),
	can_open_plans: _enum([
		"not_a_member",
		"not_workspace_owner",
		"not_original_owner",
		"creator_only_provisioning",
		"tier_not_self_serve",
		"subscription_not_started",
		"subscription_status_unrecognized"
	]).optional(),
	can_reactivate: _enum([
		"not_a_member",
		"not_workspace_owner",
		"not_original_owner",
		"no_subscription",
		"tier_not_self_serve",
		"billing_operation_in_progress",
		"billing_operation_parked",
		"cancellation_not_scheduled",
		"subscription_ended",
		"subscription_not_started",
		"subscription_status_unrecognized"
	]).optional(),
	can_revert_scheduled_change: _enum([
		"not_a_member",
		"not_workspace_owner",
		"not_original_owner",
		"tier_not_self_serve",
		"subscription_ended",
		"subscription_not_started",
		"subscription_status_unrecognized",
		"no_revertible_scheduled_change"
	]).optional(),
	can_run_workflows: _enum([
		"manual_block",
		"subscription_inactive",
		"payment_past_due",
		"no_funds",
		"workspace_cap_exceeded",
		"project_cap_exceeded",
		"user_cap_exceeded",
		"free_tier_exhausted"
	]).optional(),
	can_set_budgets: _enum([
		"not_a_member",
		"not_workspace_owner",
		"creator_only_provisioning",
		"no_subscription",
		"free_plan",
		"subscription_ended",
		"subscription_not_started",
		"subscription_status_unrecognized"
	]).optional(),
	can_set_hard_caps: _enum([
		"not_a_member",
		"not_workspace_owner",
		"creator_only_provisioning",
		"no_subscription",
		"free_plan",
		"subscription_ended",
		"subscription_not_started",
		"subscription_status_unrecognized",
		"plan_not_enterprise"
	]).optional(),
	can_subscribe_self_serve: _enum([
		"not_a_member",
		"not_workspace_owner",
		"not_original_owner",
		"creator_only_provisioning",
		"tier_not_self_serve",
		"subscription_change_in_progress",
		"subscription_not_started",
		"subscription_status_unrecognized"
	]).optional(),
	can_top_up: _enum([
		"not_a_member",
		"not_workspace_owner",
		"creator_only_provisioning",
		"payment_past_due",
		"tier_not_self_serve",
		"subscription_status_unrecognized",
		"topup_purchases_paused",
		"free_plan",
		"no_subscription",
		"subscription_ended"
	]).optional(),
	can_upgrade: _enum([
		"not_a_member",
		"not_workspace_owner",
		"not_original_owner",
		"creator_only_provisioning",
		"tier_not_self_serve",
		"subscription_change_in_progress",
		"subscription_not_started",
		"subscription_status_unrecognized",
		"billing_state_unknown",
		"no_subscription",
		"subscription_ended",
		"payment_past_due",
		"billing_operation_parked",
		"billing_operation_in_progress",
		"sales_managed",
		"no_upgrade_available"
	]).optional(),
	can_view_auto_top_up: _enum([
		"not_a_member",
		"not_workspace_owner",
		"creator_only_provisioning",
		"payment_past_due",
		"tier_not_self_serve",
		"subscription_status_unrecognized",
		"topup_purchases_paused"
	]).optional(),
	can_view_auto_top_up_member_notice: _enum([
		"not_a_member",
		"workspace_owner",
		"payment_past_due",
		"tier_not_self_serve",
		"subscription_status_unrecognized",
		"topup_purchases_paused"
	]).optional(),
	can_view_own_usage: _enum(["not_a_member", "usage_attribution_unavailable"]).optional(),
	can_view_pending_invites: _enum(["not_a_member", "not_workspace_owner"]).optional(),
	can_view_team_usage: _enum([
		"not_a_member",
		"not_workspace_owner",
		"usage_attribution_unavailable"
	]).optional(),
	can_view_workspace_usage: _enum(["not_a_member", "not_workspace_owner"]).optional()
});
/**
* Identifies capability values currently using safe rollout defaults
* instead of deterministic policy results. A true value is UI guidance,
* not evidence that the corresponding write will succeed.
*
*/
var zBillingCapabilityRolloutDefaults = object({
	can_downgrade_to_personal: boolean(),
	can_subscribe_self_serve: boolean(),
	can_top_up: boolean()
});
var zBillingCapabilityScope = object({
	user_id: string(),
	workspace_id: string()
});
/**
* A single history event. The cloud history-events store is the single source of truth for both billing events (charges, credits, adjustments) and user-facing usage events.
*/
var zBillingEvent = object({
	api_key_name: string().optional(),
	api_key_prefix: string().optional(),
	api_key_revoked: boolean().optional(),
	createdAt: datetime(),
	deployment_id: string().optional(),
	deployment_name: string().optional(),
	event_id: string(),
	event_type: string(),
	member_display_name: string().optional(),
	member_email: string().optional(),
	member_former: boolean().optional(),
	member_user_id: string().optional(),
	params: record(string(), unknown()).optional(),
	unattributed: boolean().optional()
});
/**
* Paginated list of billing events for a workspace.
*/
var zBillingEventsResponse = object({
	attribution_since: datetime().optional(),
	events: array(zBillingEvent),
	limit: int(),
	page: int(),
	total: int(),
	totalPages: int()
});
object({
	plan_slug: string().min(1).max(128).regex(/^[A-Za-z0-9_-]+$/),
	team_credit_stop_id: string().min(1).max(128).regex(/^[A-Za-z0-9_-]+$/).optional()
});
/**
* An issued handoff. The token is single use and expires within 60 seconds.
*/
var zBillingHandoffCreateResponse = object({
	entry_url: string(),
	expires_at: datetime(),
	request_id: string()
});
object({ token: string().min(1).max(128) });
/**
* The user a scoped billing session acts as.
*/
var zBillingHandoffUser = object({
	email: string(),
	id: string()
});
/**
* The workspace a scoped billing session is bound to.
*/
var zBillingHandoffWorkspace = object({
	id: string(),
	name: string(),
	type: string()
});
object({
	expires_at: datetime(),
	role: _enum(["owner", "member"]),
	session_token: string(),
	user: zBillingHandoffUser,
	workspace: zBillingHandoffWorkspace
});
var zBillingOpCancelResponse = object({
	billing_op_id: string(),
	status: _enum(["canceled", "cancel_requested"])
});
object({ status: _enum([
	"pending",
	"succeeded",
	"failed",
	"reconciliation_needed"
]) });
/**
* Answers "should this client show and apply a promotion right now?". Non-null means yes: show the offer, put `promotion_code` on plan links and follow `auto_apply` at checkout. Null means no promotion is running, and clients show and apply nothing. It is not a statement about the caller: it does not say this visitor or workspace qualifies, and a code restricted to first-time customers is still refused at checkout for anyone else.
*/
var zBillingPromotion = object({
	auto_apply: boolean(),
	ends_at: datetime().nullable(),
	percent_off: number().nullable(),
	promotion_code: string()
}).nullable();
object({ promotion: zBillingPromotion });
/**
* Payment lifecycle status
*/
var zBillingStatus = _enum([
	"awaiting_payment_method",
	"pending_payment",
	"paid",
	"payment_failed",
	"paused",
	"inactive"
]);
/**
* A tax identifier for a company Stripe customer. Stripe validates the
* type/value combination synchronously and verifies VAT/ABN-style IDs
* asynchronously.
*
*/
var zBillingTaxId = object({
	type: string(),
	value: string()
});
object({
	address: zBillingAddress.optional(),
	company_name: string().optional(),
	tax_id: zBillingTaxId.optional()
});
object({
	address: zBillingAddress.optional(),
	company_name: string().optional(),
	tax_id: zBillingTaxId.optional()
});
/**
* What happened to a threshold alert's email. `sent`: the email provider accepted it for at least one recipient, which is not proof it was delivered or read. `failed`: no one was sent it and at least one send failed. `skipped`: there was nothing to send, for example no recipient has an email address. Show `failed` and `skipped` as "not sent"; neither means the threshold was not crossed.
*
*/
var zBudgetAlertStatus = _enum([
	"sent",
	"failed",
	"skipped"
]);
/**
* The email outcome of one threshold alert in the current billing period. It records the email, not the crossing.
*
*/
var zBudgetAlert = object({
	percent: int(),
	sent_at: datetime().nullable(),
	status: zBudgetAlertStatus
});
var zBudgetChange = object({
	action: _enum([
		"created",
		"updated",
		"archived",
		"downgraded"
	]),
	actor_user_id: string(),
	after: record(string(), unknown()).nullable(),
	before: record(string(), unknown()).nullable(),
	changed_at: datetime()
});
/**
* A selected job that stayed where it was, and why.
*/
var zBudgetHeldJobNotResumed = object({
	budget: record(string(), unknown()).optional(),
	denied_reason: string().optional(),
	job_id: uuid(),
	reason: _enum([
		"not_found",
		"not_held",
		"budget_exceeded",
		"budget_check_unavailable",
		"spend_denied",
		"no_free_slot",
		"failed"
	])
});
object({
	cursor: string().optional(),
	job_ids: array(uuid()).max(100).optional()
});
/**
* The outcome of one resume call. Every selected job is in exactly one of the two lists.
*/
var zBudgetHeldJobsResumeResult = object({
	more_held: boolean(),
	next_cursor: string().optional(),
	not_resumed: array(zBudgetHeldJobNotResumed),
	resumed: array(uuid())
});
object({ changes: array(zBudgetChange) });
/**
* `soft` alerts at its thresholds and never refuses spend. `hard` also refuses spend once the limit is reached; Enterprise plans only.
*
*/
var zBudgetMode = _enum(["hard", "soft"]);
/**
* How long a budget applies. `current_period`: until the current billing period ends. `until`: through the period holding `ends_at`. `indefinitely`: every period, with no end.
*
*/
var zBudgetRepeat = _enum([
	"current_period",
	"until",
	"indefinitely"
]);
/**
* What a budget limits.
*/
var zBudgetScopeKind = _enum([
	"workspace",
	"member",
	"api_key",
	"deployment"
]);
/**
* A budget with its spend in the workspace's current billing period. This is the subscription cycle or, when there is no cycle, the UTC calendar month. Only a workspace whose subscription is unresolved has no budget period. Amounts come in credits and in micro-USD; a client shows credits as received and never converts.
*
*/
var zBudget = object({
	alert_percents: array(int()),
	alerts: array(zBudgetAlert),
	alerts_available: boolean(),
	created_by: string(),
	crossed_alert_percent: int().nullable(),
	ends_at: datetime().nullable(),
	id: string(),
	limit_credits: bigint().min(BigInt("-9223372036854775808"), { error: "Invalid value: Expected int64 to be >= -9223372036854775808" }).max(BigInt("9223372036854775807"), { error: "Invalid value: Expected int64 to be <= 9223372036854775807" }),
	limit_micro_usd: bigint().min(BigInt("-9223372036854775808"), { error: "Invalid value: Expected int64 to be >= -9223372036854775808" }).max(BigInt("9223372036854775807"), { error: "Invalid value: Expected int64 to be <= 9223372036854775807" }),
	mode: zBudgetMode,
	owner_email: string().nullable(),
	percent_used: bigint().min(BigInt("-9223372036854775808"), { error: "Invalid value: Expected int64 to be >= -9223372036854775808" }).max(BigInt("9223372036854775807"), { error: "Invalid value: Expected int64 to be <= 9223372036854775807" }),
	repeat: zBudgetRepeat,
	resets_at: datetime().nullable(),
	scope_id: string(),
	scope_kind: zBudgetScopeKind,
	spend_updated_at: datetime().nullable(),
	spent_credits: bigint().min(BigInt("-9223372036854775808"), { error: "Invalid value: Expected int64 to be >= -9223372036854775808" }).max(BigInt("9223372036854775807"), { error: "Invalid value: Expected int64 to be <= 9223372036854775807" }),
	spent_micro_usd: bigint().min(BigInt("-9223372036854775808"), { error: "Invalid value: Expected int64 to be >= -9223372036854775808" }).max(BigInt("9223372036854775807"), { error: "Invalid value: Expected int64 to be <= 9223372036854775807" }),
	updated_by: string()
});
object({
	alert_percents: array(int().gte(1).lte(100)).min(1).max(5).optional(),
	ends_at: datetime().optional(),
	limit_credits: bigint().min(BigInt("-9223372036854775808"), { error: "Invalid value: Expected int64 to be >= -9223372036854775808" }).max(BigInt("9223372036854775807"), { error: "Invalid value: Expected int64 to be <= 9223372036854775807" }).optional(),
	limit_micro_usd: bigint().min(BigInt("-9223372036854775808"), { error: "Invalid value: Expected int64 to be >= -9223372036854775808" }).max(BigInt("9223372036854775807"), { error: "Invalid value: Expected int64 to be <= 9223372036854775807" }).optional(),
	mode: zBudgetMode,
	repeat: zBudgetRepeat.optional(),
	scope_id: string(),
	scope_kind: zBudgetScopeKind
});
object({
	auto_top_up_conflict: boolean(),
	budgets: array(zBudget),
	viewer: _enum(["owner", "member"]).optional()
});
object({
	alert_percents: array(int().gte(1).lte(100)).min(1).max(5).optional(),
	ends_at: datetime().optional(),
	limit_credits: bigint().min(BigInt("-9223372036854775808"), { error: "Invalid value: Expected int64 to be >= -9223372036854775808" }).max(BigInt("9223372036854775807"), { error: "Invalid value: Expected int64 to be <= 9223372036854775807" }).optional(),
	limit_micro_usd: bigint().min(BigInt("-9223372036854775808"), { error: "Invalid value: Expected int64 to be >= -9223372036854775808" }).max(BigInt("9223372036854775807"), { error: "Invalid value: Expected int64 to be <= 9223372036854775807" }).optional(),
	mode: zBudgetMode.optional(),
	repeat: zBudgetRepeat.optional()
});
object({
	auto_top_up_conflict: boolean(),
	budget: zBudget,
	held_jobs_count: int().gte(0).optional()
});
object({ revoked_count: int().gte(0) });
var zCccActivityPageRef = object({
	slug: string(),
	title: string(),
	type: _enum([
		"model",
		"workflow",
		"app"
	]),
	uid: uuid()
});
var zCccActivityItem = object({
	actor_uid: string(),
	at: datetime(),
	catalog_status: _enum([
		"draft",
		"published",
		"reverted",
		"archived"
	]).optional(),
	changed_fields: array(string()).max(50).optional(),
	file_count: int().optional(),
	is_deleted: boolean().optional(),
	is_new: boolean().optional(),
	kind: _enum([
		"save",
		"publish",
		"discard",
		"revert"
	]),
	page: zCccActivityPageRef.optional(),
	page_count: int().optional(),
	pages: array(zCccActivityPageRef).max(50).optional(),
	previous_revision_uid: uuid().optional(),
	restored_from: bigint().min(BigInt("-9223372036854775808"), { error: "Invalid value: Expected int64 to be >= -9223372036854775808" }).max(BigInt("9223372036854775807"), { error: "Invalid value: Expected int64 to be <= 9223372036854775807" }).optional(),
	restored_revision: bigint().min(BigInt("-9223372036854775808"), { error: "Invalid value: Expected int64 to be >= -9223372036854775808" }).max(BigInt("9223372036854775807"), { error: "Invalid value: Expected int64 to be <= 9223372036854775807" }).optional(),
	reverted: boolean().optional(),
	reverted_revision: bigint().min(BigInt("-9223372036854775808"), { error: "Invalid value: Expected int64 to be >= -9223372036854775808" }).max(BigInt("9223372036854775807"), { error: "Invalid value: Expected int64 to be <= 9223372036854775807" }).optional(),
	revision: bigint().min(BigInt("-9223372036854775808"), { error: "Invalid value: Expected int64 to be >= -9223372036854775808" }).max(BigInt("9223372036854775807"), { error: "Invalid value: Expected int64 to be <= 9223372036854775807" }).optional(),
	revision_uid: uuid().optional()
});
object({
	has_more: boolean(),
	items: array(zCccActivityItem).max(100),
	last_publish: object({
		actor_uid: string(),
		at: datetime(),
		reverted: boolean(),
		revision: bigint().min(BigInt("-9223372036854775808"), { error: "Invalid value: Expected int64 to be >= -9223372036854775808" }).max(BigInt("9223372036854775807"), { error: "Invalid value: Expected int64 to be <= 9223372036854775807" })
	}).nullable(),
	next_cursor: string().max(256).optional()
});
var zCccCatalogState = object({
	draft_generation: bigint().gte(BigInt(0)).max(BigInt("9223372036854775807"), { error: "Invalid value: Expected int64 to be <= 9223372036854775807" }),
	draft_rev: bigint().gte(BigInt(1)).max(BigInt("9223372036854775807"), { error: "Invalid value: Expected int64 to be <= 9223372036854775807" }),
	live_rev: bigint().gte(BigInt(1)).max(BigInt("9223372036854775807"), { error: "Invalid value: Expected int64 to be <= 9223372036854775807" }),
	next_rev: bigint().gte(BigInt(1)).max(BigInt("9223372036854775807"), { error: "Invalid value: Expected int64 to be <= 9223372036854775807" }),
	previous_live_rev: bigint().gte(BigInt(1)).max(BigInt("9223372036854775807"), { error: "Invalid value: Expected int64 to be <= 9223372036854775807" }).nullable()
});
object({
	actor_uid: string().min(1),
	can_access_catalog: boolean(),
	can_apply: boolean(),
	can_edit: boolean(),
	can_manage_users: boolean(),
	can_transfer: boolean(),
	owner_uid: string().min(1),
	state: zCccCatalogState
});
object({
	publish_enabled: boolean(),
	receipt_version: literal(1),
	selected_count: int().gte(1).lte(5e3),
	selected_versions_digest: string().regex(/^[0-9a-f]{64}$/),
	selection_digest: string().regex(/^[0-9a-f]{64}$/),
	state: zCccCatalogState,
	unchecked_count: int().gte(0).lte(5e3)
});
var zCccCreatorLink = object({
	label: string(),
	url: url()
});
object({
	avatar_url: string(),
	bio: string().max(5e3),
	display_name: string(),
	links: array(zCccCreatorLink).max(8),
	username: string()
});
var zCccCreatorSummary = object({
	avatar_url: string(),
	display_name: string(),
	username: string(),
	workflow_count: int().gte(1)
});
object({
	items: array(zCccCreatorSummary).max(100),
	next_cursor: string().max(200).optional()
});
/**
* Flat type-versioned CCC JSON. Domain schemas (/api/v1/catalog/schemas/{type}/{version}) constrain authored fields. The readOnly properties are server metadata returned by reads; a save may send them back unchanged and they are ignored, never applied. expected_draft_rev and expected_revision_uid are the save concurrency tokens.
*/
var zCccjson = object({
	catalog_rev: bigint().min(BigInt("-9223372036854775808"), { error: "Invalid value: Expected int64 to be >= -9223372036854775808" }).max(BigInt("9223372036854775807"), { error: "Invalid value: Expected int64 to be <= 9223372036854775807" }).readonly().optional(),
	creator_uid: string().readonly().optional(),
	digest: string().readonly().optional(),
	draft_generation: bigint().min(BigInt("-9223372036854775808"), { error: "Invalid value: Expected int64 to be >= -9223372036854775808" }).max(BigInt("9223372036854775807"), { error: "Invalid value: Expected int64 to be <= 9223372036854775807" }).readonly().optional(),
	edit_sequence: bigint().min(BigInt("-9223372036854775808"), { error: "Invalid value: Expected int64 to be >= -9223372036854775808" }).max(BigInt("9223372036854775807"), { error: "Invalid value: Expected int64 to be <= 9223372036854775807" }).readonly().optional(),
	is_deleted: boolean().readonly().optional(),
	owner_uid: string().readonly().optional(),
	revision_uid: uuid().readonly().optional(),
	saved_at: datetime().readonly().optional(),
	saved_by_uid: string().readonly().optional(),
	uid: uuid().readonly().optional()
});
/**
* One immutable save: the flat CCCJSON read plus the status of the catalog revision that holds it and its save time.
*/
var zCccHistoryItem = zCccjson.and(object({
	catalog_status: _enum([
		"draft",
		"published",
		"reverted",
		"archived"
	]),
	saved_at: datetime()
}));
object({
	has_more: boolean(),
	items: array(zCccHistoryItem),
	next_cursor: string().optional()
});
object({
	path: string(),
	slug: string(),
	type: _enum([
		"workflow",
		"app",
		"model"
	])
});
var zCccMediaConstraint = object({
	max_bytes: bigint().min(BigInt("-9223372036854775808"), { error: "Invalid value: Expected int64 to be >= -9223372036854775808" }).max(BigInt("9223372036854775807"), { error: "Invalid value: Expected int64 to be <= 9223372036854775807" }).optional(),
	max_height: int().optional(),
	max_width: int().optional(),
	mime_type: string(),
	min_bytes: bigint().min(BigInt("-9223372036854775808"), { error: "Invalid value: Expected int64 to be >= -9223372036854775808" }).max(BigInt("9223372036854775807"), { error: "Invalid value: Expected int64 to be <= 9223372036854775807" }).optional()
});
/**
* Matching pages per type. Every filter applies except types.
*/
var zCccPageCounts = object({
	app: int().gte(0),
	model: int().gte(0),
	workflow: int().gte(0)
});
/**
* Card picture. Absent when the page has none, which is what missing=cover selects.
*/
var zCccPagePreview = object({
	kind: _enum(["image", "video"]),
	src: string()
});
/**
* Display data for the row.
*/
var zCccPagePresentation = object({ preview: zCccPagePreview.optional() });
/**
* One model, workflow or app page at its Draft head.
*/
var zCccPageRow = object({
	author_uid: string(),
	description: string().max(1e3),
	enabled: boolean(),
	has_draft_edits: boolean(),
	has_live: boolean(),
	held_until_start: boolean(),
	is_deleted: boolean(),
	on_desktop: boolean(),
	on_hub: boolean(),
	presentation: zCccPagePresentation,
	revision_uid: uuid(),
	saved_at: datetime(),
	saved_by_uid: string(),
	slug: string().max(200),
	status: _enum([
		"removed",
		"not_live",
		"unpublished",
		"hidden",
		"scheduled",
		"live"
	]),
	title: string().max(300),
	type: _enum([
		"model",
		"workflow",
		"app"
	]),
	uid: uuid(),
	visibility: string().max(20),
	visible_from: string().max(100)
});
/**
* Live and Draft revisions this page was read from.
*/
var zCccPagesState = object({
	draft_generation: bigint().min(BigInt("-9223372036854775808"), { error: "Invalid value: Expected int64 to be >= -9223372036854775808" }).max(BigInt("9223372036854775807"), { error: "Invalid value: Expected int64 to be <= 9223372036854775807" }),
	draft_rev: bigint().min(BigInt("-9223372036854775808"), { error: "Invalid value: Expected int64 to be >= -9223372036854775808" }).max(BigInt("9223372036854775807"), { error: "Invalid value: Expected int64 to be <= 9223372036854775807" }),
	live_rev: bigint().min(BigInt("-9223372036854775808"), { error: "Invalid value: Expected int64 to be >= -9223372036854775808" }).max(BigInt("9223372036854775807"), { error: "Invalid value: Expected int64 to be <= 9223372036854775807" }),
	next_rev: bigint().min(BigInt("-9223372036854775808"), { error: "Invalid value: Expected int64 to be >= -9223372036854775808" }).max(BigInt("9223372036854775807"), { error: "Invalid value: Expected int64 to be <= 9223372036854775807" }),
	previous_live_rev: bigint().min(BigInt("-9223372036854775808"), { error: "Invalid value: Expected int64 to be >= -9223372036854775808" }).max(BigInt("9223372036854775807"), { error: "Invalid value: Expected int64 to be <= 9223372036854775807" }).nullable()
});
object({
	as_of: datetime(),
	counts: zCccPageCounts,
	has_more: boolean(),
	items: array(zCccPageRow).max(100),
	next_cursor: string().max(2048).optional(),
	state: zCccPagesState
});
/**
* Holds when field equals equals (a bool or string). if_absent decides when field is absent or null; a value of another shape holds.
*/
var zCccPublicationCondition = object({
	equals: unknown(),
	field: string(),
	if_absent: lazy(() => zCccPublicationCondition).optional()
});
/**
* One publish-time field rule. Publish enforces required levels, media constraints and resolves_to references; recommended levels are advice only.
*/
var zCccPublicationRule = object({
	fields: array(string()).min(1),
	level: _enum(["required", "recommended"]).optional(),
	media: zCccMediaConstraint.optional(),
	message: string(),
	resolves_to: string().optional(),
	types: array(_enum([
		"model",
		"workflow",
		"app",
		"template_set"
	])).optional(),
	when: zCccPublicationCondition.optional()
});
/**
* One tag and the number of eligible model and workflow pages that carry it
*/
var zCccSiteTagUsageItem = object({
	count: int().gte(1),
	tag: string().min(1)
});
object({
	generation: int(),
	revision_id: int(),
	tags: array(zCccSiteTagUsageItem).max(5e3)
});
/**
* One app page at its Draft head, with only what a Desktop card shows.
*/
var zCccStaffApp = object({
	description: string().max(1e3),
	draft_page: string().max(2048).optional(),
	enabled: boolean(),
	hub_page: string().max(300).optional(),
	on_desktop: boolean(),
	on_hub: boolean(),
	picture: string().max(200).optional(),
	slug: string().max(200),
	status: _enum([
		"not_live",
		"unpublished",
		"hidden",
		"scheduled",
		"live"
	]),
	title: string().max(300),
	uid: uuid()
});
object({
	has_more: boolean(),
	items: array(zCccStaffApp).max(100),
	next_cursor: string().max(2048).optional()
});
var zCccStaffPermissions = object({
	account_id: string().min(1).max(128),
	avatar_url: string().max(4e3).optional(),
	can_edit: boolean(),
	can_manage_users: boolean(),
	can_publish: boolean(),
	can_transfer: boolean(),
	display_name: string().max(200).optional(),
	updated_at: datetime(),
	updated_by: string(),
	version: bigint().gte(BigInt(1)).max(BigInt("9223372036854775807"), { error: "Invalid value: Expected int64 to be <= 9223372036854775807" })
});
var zCccStagingMediaUse = object({
	differs_from_head: boolean(),
	file_version_uid: uuid().optional(),
	is_deleted: boolean(),
	mime_type: string().optional(),
	name: string().optional(),
	origin: boolean(),
	slug: string().optional(),
	title: string(),
	type: _enum([
		"model",
		"workflow",
		"app",
		"template_set"
	]),
	uid: uuid()
});
var zCccStagingPresentation = object({
	media_name: string().optional(),
	preview: object({
		kind: _enum(["image", "video"]),
		src: string()
	}).optional(),
	uses: array(zCccStagingMediaUse).optional()
});
var zCccStagingResource = object({
	author_uid: string(),
	document: object({
		change_id: string().optional(),
		enabled: boolean().optional(),
		name: string().optional(),
		provider: string().optional(),
		slug: string().optional(),
		title: string().optional(),
		visibility: string().optional(),
		visible_from: string().optional()
	}),
	is_deleted: boolean(),
	revision_uid: uuid(),
	saved_by_uid: string().optional(),
	type: _enum([
		"model",
		"workflow",
		"app",
		"media",
		"template_set"
	]),
	uid: uuid()
});
var zCccStagingRow = object({
	before: zCccStagingResource.optional(),
	content: zCccStagingResource,
	decision: _enum([
		"NEW",
		"APPROVED",
		"DEFERRED",
		"DELETED"
	]),
	presentation: zCccStagingPresentation.optional(),
	saved_at: datetime().optional(),
	status: _enum([
		"NEW",
		"APPROVED",
		"DEFERRED",
		"DELETED"
	]),
	summary: string()
});
object({
	items: array(zCccStagingRow).max(5e3).optional(),
	representation: _enum([
		"page",
		"selection",
		"detail"
	]).optional(),
	selection_digest: string().optional(),
	state: zCccCatalogState.optional(),
	unresolved_count: int().optional()
});
object({
	contract_version: string(),
	environment: string(),
	format: _enum(["openapi-3.0-schema"]),
	publication: object({ rules: array(zCccPublicationRule) }).optional(),
	schema: record(string(), unknown()),
	schema_version: int(),
	server_fields: array(string()).optional(),
	type: _enum([
		"model",
		"workflow",
		"app",
		"template_set",
		"media"
	])
});
var zCccWebsiteCardFacet = object({
	count: int().gte(0).optional(),
	label: string(),
	value: string()
});
var zCccWebsiteCardFacets = object({
	categories: array(zCccWebsiteCardFacet).max(100),
	models: array(zCccWebsiteCardFacet).max(100),
	use_cases: array(zCccWebsiteCardFacet).max(100)
});
var zCccWebsiteModelDirectory = object({
	generation: bigint().min(BigInt("-9223372036854775808"), { error: "Invalid value: Expected int64 to be >= -9223372036854775808" }).max(BigInt("9223372036854775807"), { error: "Invalid value: Expected int64 to be <= 9223372036854775807" }).optional(),
	items: array(object({
		provider: string(),
		slug: string(),
		title: string(),
		uid: uuid()
	})).max(5e3),
	revision_id: bigint().min(BigInt("-9223372036854775808"), { error: "Invalid value: Expected int64 to be >= -9223372036854775808" }).max(BigInt("9223372036854775807"), { error: "Invalid value: Expected int64 to be <= 9223372036854775807" })
});
var zCccWebsiteRootPageInfo = object({
	has_more: boolean(),
	page_size: literal(24)
});
var zCccWebsiteRootTab = object({
	facets: zCccWebsiteCardFacets,
	page: zCccWebsiteRootPageInfo,
	sort_orders: array(_enum([
		"popular",
		"name",
		"newest",
		"priceAsc",
		"priceDesc"
	])).max(5)
});
var zCccWebsiteRootTabs = object({
	apps: zCccWebsiteRootTab,
	models: zCccWebsiteRootTab,
	workflows: zCccWebsiteRootTab
});
/**
* Response when a cancellation is accepted but has not committed yet. Carries no cancel_at: no cancellation time exists to report until the operation settles. The billing operation reports only status, so once it reaches `succeeded` the committed date is read from `cancel_at` on `GET /api/billing/status`.
*/
var zCancelSubscriptionAcceptedResponse = object({
	billing_op_id: string(),
	status: _enum(["pending"])
});
object({ idempotency_key: string().optional() });
/**
* Response after successfully cancelling a subscription.
*/
var zCancelSubscriptionResponse = object({
	billing_op_id: string(),
	cancel_at: datetime()
});
/**
* Display data for one governable partner provider.
*/
var zCatalogProvider = object({
	display_name: string(),
	node_categories: array(string()),
	provider_id: string()
});
object({
	auth_hash: string(),
	customer_id: string(),
	mode: _enum([
		"live",
		"test",
		"sandbox"
	]),
	offer_subscription_id: string().min(1).optional()
});
var zCloudNodeCompatibility = object({ missing_node_types: array(string()) });
/**
* A model file and the ComfyUI model folder it is read from.
*/
var zCompatibilityModel = object({
	folder: string(),
	name: string()
});
object({
	models: array(zCompatibilityModel).optional(),
	node_types: array(string())
});
var zCloudWorkflowCompatibility = object({
	missing_models: array(zCompatibilityModel).optional(),
	missing_node_types: array(string())
});
/**
* Which of the posted node types and models Comfy Cloud does not have.
*/
var zCloudCompatibility = object({ cloud: zCloudWorkflowCompatibility });
var zContentCatalogRecord = object({
	data: record(string(), unknown()),
	deleted: boolean(),
	edit_version: string(),
	enabled: boolean(),
	kind: _enum([
		"MODEL",
		"WORKFLOW",
		"APP",
		"TEMPLATE_SET"
	]),
	last_modified: datetime().optional(),
	revision: bigint().gte(BigInt(1)).max(BigInt("9223372036854775807"), { error: "Invalid value: Expected int64 to be <= 9223372036854775807" }),
	slug: string(),
	uid: string(),
	visibility: _enum(["PUBLIC", "STAFF"]),
	visible_from: datetime().optional()
});
object({
	available_kinds: array(_enum([
		"MODEL",
		"WORKFLOW",
		"APP"
	])).max(3),
	facets: zCccWebsiteCardFacets,
	generation: bigint().min(BigInt("-9223372036854775808"), { error: "Invalid value: Expected int64 to be >= -9223372036854775808" }).max(BigInt("9223372036854775807"), { error: "Invalid value: Expected int64 to be <= 9223372036854775807" }).optional(),
	has_more: boolean(),
	items: array(zContentCatalogRecord).max(24),
	next_cursor: string().max(4096).optional(),
	page_size: int().gte(1).lte(24),
	previous_cursor: string().max(4096).optional(),
	revision_id: bigint().min(BigInt("-9223372036854775808"), { error: "Invalid value: Expected int64 to be >= -9223372036854775808" }).max(BigInt("9223372036854775807"), { error: "Invalid value: Expected int64 to be <= 9223372036854775807" }),
	sort_orders: array(_enum([
		"popular",
		"name",
		"newest",
		"priceAsc",
		"priceDesc"
	])).max(5),
	total: int().gte(0).optional()
});
object({
	as_of: datetime(),
	items: array(zContentCatalogRecord).max(5e3),
	model_directory: zCccWebsiteModelDirectory,
	next_visibility_at: datetime().nullable(),
	revision_id: bigint().min(BigInt("-9223372036854775808"), { error: "Invalid value: Expected int64 to be >= -9223372036854775808" }).max(BigInt("9223372036854775807"), { error: "Invalid value: Expected int64 to be <= 9223372036854775807" }),
	tabs: zCccWebsiteRootTabs
});
object({
	generation: bigint().min(BigInt("-9223372036854775808"), { error: "Invalid value: Expected int64 to be >= -9223372036854775808" }).max(BigInt("9223372036854775807"), { error: "Invalid value: Expected int64 to be <= 9223372036854775807" }),
	items: array(zContentCatalogRecord),
	revision_id: bigint().gte(BigInt(1)).max(BigInt("9223372036854775807"), { error: "Invalid value: Expected int64 to be <= 9223372036854775807" })
}).and(object({
	has_more: boolean(),
	next_cursor: string().optional(),
	page_size: int().gte(1).lte(100)
}));
object({
	avatar_token: string().optional(),
	description: string().optional(),
	display_name: string().optional(),
	username: string(),
	website_urls: array(string()).optional(),
	workspace_id: string()
});
object({ email: email() });
object({
	credential_type: _enum(["api_key", "gcp_service_account"]).optional().default("api_key"),
	name: string().min(1).max(255),
	provider: string().max(64).optional(),
	secret_value: string().min(1)
});
/**
* Response after creating a session cookie
*/
var zCreateSessionResponse = object({
	expiresIn: int().optional(),
	success: boolean()
});
/**
* A hosted Stripe Checkout session for a credit top-up.
*/
var zCreateTopupCheckoutResponse = object({
	checkout_url: url(),
	session_id: string().optional()
});
object({ amount_cents: bigint().min(BigInt("-9223372036854775808"), { error: "Invalid value: Expected int64 to be >= -9223372036854775808" }).max(BigInt("9223372036854775807"), { error: "Invalid value: Expected int64 to be <= 9223372036854775807" }) });
/**
* Legacy on-file top-up. Explicit payment authority, save/default fields and auto_top_up require the dedicated interactive route and are rejected here, including null or false values.
*/
var zCreateTopupRequest = object({
	amount_cents: bigint().gte(BigInt(500)).max(BigInt("9223372036854775807"), { error: "Invalid value: Expected int64 to be <= 9223372036854775807" }),
	checkout_attempt_id: string().optional(),
	idempotency_key: string().optional()
});
/**
* Response after successfully purchasing a credit top-up.
*/
var zCreateTopupResponse = object({
	amount_cents: bigint().min(BigInt("-9223372036854775808"), { error: "Invalid value: Expected int64 to be >= -9223372036854775808" }).max(BigInt("9223372036854775807"), { error: "Invalid value: Expected int64 to be <= 9223372036854775807" }),
	billing_op_id: string(),
	status: _enum([
		"pending",
		"completed",
		"failed"
	]),
	topup_id: string()
});
object({
	default_view: _enum(["workflow", "app"]).optional(),
	description: string().optional(),
	forked_from_workflow_id: string().optional(),
	forked_from_workflow_version_id: string().optional(),
	name: string().optional(),
	workflow_json: record(string(), unknown())
});
object({
	base_version: int(),
	workflow_json: record(string(), unknown())
});
object({
	description: string().max(5e3).optional(),
	expires_at: datetime().optional(),
	name: string()
});
object({
	created_at: datetime(),
	description: string().max(5e3),
	expires_at: datetime().optional(),
	id: uuid(),
	key: string(),
	key_prefix: string(),
	name: string()
});
object({ name: string().min(1).max(100) });
/**
* One way a provider's credential can be entered. When a provider exposes more than one option, clients present a sub-selection; the selected option's credential_type is sent on CreateSecretRequest.
*/
var zCredentialOption = object({
	credential_type: _enum(["api_key", "gcp_service_account"]),
	input_type: _enum(["text", "json_file"]),
	label: string()
});
var zCreditValidityFact = object({
	expires_at: datetime().optional(),
	rollover: _enum([
		"none",
		"allowed",
		"unknown"
	]).optional(),
	state: _enum([
		"expiring",
		"mixed",
		"unknown"
	])
});
/**
* Display-only validity of the current shared wallet, including old-contract value and custom grants. Not a new-purchase quote or a spend decision. Missing facts on an older server mean unknown. No default year is inferred.
*/
var zCreditValidity = object({
	plan: zCreditValidityFact,
	top_up: zCreditValidityFact
});
/**
* Current credit balance and usage details for a workspace. Every amount here is CENTS of `currency`. The `*_micros` fields are a misnamed legacy set kept for wire compatibility; the `*_cents` fields beside them carry the identical values under honest names. `amount_micros` stays required and `amount_cents` is optional so existing strict clients are unaffected.
*/
var zBillingBalanceResponse = object({
	amount_cents: number().optional(),
	amount_micros: number(),
	cloud_credit_balance_cents: number().optional(),
	cloud_credit_balance_micros: number().optional(),
	cloud_credit_display_balance_cents: number().optional(),
	credit_validity: zCreditValidity.optional(),
	currency: string(),
	effective_balance_authoritative: boolean().optional(),
	effective_balance_cents: number().optional(),
	effective_balance_micros: number().optional(),
	low_balance: boolean().optional(),
	max_topup_cents: bigint().min(BigInt("-9223372036854775808"), { error: "Invalid value: Expected int64 to be >= -9223372036854775808" }).max(BigInt("9223372036854775807"), { error: "Invalid value: Expected int64 to be <= 9223372036854775807" }).optional(),
	max_topup_credits: bigint().min(BigInt("-9223372036854775808"), { error: "Invalid value: Expected int64 to be >= -9223372036854775808" }).max(BigInt("9223372036854775807"), { error: "Invalid value: Expected int64 to be <= 9223372036854775807" }).optional(),
	min_topup_cents: bigint().min(BigInt("-9223372036854775808"), { error: "Invalid value: Expected int64 to be >= -9223372036854775808" }).max(BigInt("9223372036854775807"), { error: "Invalid value: Expected int64 to be <= 9223372036854775807" }).optional(),
	min_topup_credits: bigint().min(BigInt("-9223372036854775808"), { error: "Invalid value: Expected int64 to be >= -9223372036854775808" }).max(BigInt("9223372036854775807"), { error: "Invalid value: Expected int64 to be <= 9223372036854775807" }).optional(),
	pending_charges_cents: number().optional(),
	pending_charges_micros: number().optional(),
	prepaid_balance_cents: number().optional(),
	prepaid_balance_micros: number().optional(),
	scoped_balance_cents: record(string(), number()).optional(),
	suggested_topup_amount_cents: bigint().min(BigInt("-9223372036854775808"), { error: "Invalid value: Expected int64 to be >= -9223372036854775808" }).max(BigInt("9223372036854775807"), { error: "Invalid value: Expected int64 to be <= 9223372036854775807" }).nullish()
});
/**
* The workspace bound to the presented credential, plus how that credential authenticated. Same shape as Workspace with the caller's role and the auth method added, and without created_at (callers of this endpoint want identity, not provenance).
*/
var zCurrentWorkspaceResponse = object({
	auth_method: string(),
	id: string(),
	name: string(),
	permissions: array(string()).optional(),
	role: _enum(["owner", "member"]).optional(),
	type: _enum(["personal", "team"])
});
/**
* Response after deleting a session cookie
*/
var zDeleteSessionResponse = object({ success: boolean() });
/**
* Error body of local ComfyUI's /api/deploy* routes. Branch on `error`, never on `message`.
*/
var zDeployToCloudError = object({
	error: _enum([
		"offline",
		"multiple_credentials",
		"invalid_api_key_format",
		"invalid_body",
		"missing_credentials",
		"unauthorized",
		"too_large",
		"too_many_bundles",
		"builder_rejected",
		"builder_unavailable",
		"builder_busy"
	]),
	message: string().optional()
});
object({ releaseId: string() });
object({ node_types: array(string()) });
/**
* One model file added to a deployment: comfy-deploy's DeploymentModel (an entry of its GET /v1/deployments/{id}/models, and its POST 202), passed through as written; the fields are comfy-deploy's.
*/
var zDeploymentModel = object({
	failure: string().optional(),
	filename: string(),
	id: string(),
	sizeBytes: bigint().min(BigInt("-9223372036854775808"), { error: "Invalid value: Expected int64 to be >= -9223372036854775808" }).max(BigInt("9223372036854775807"), { error: "Invalid value: Expected int64 to be <= 9223372036854775807" }),
	status: _enum([
		"adding",
		"ready",
		"failed",
		"removing"
	]),
	type: string()
});
/**
* comfy-deploy's DeploymentModelList (its GET /v1/deployments/{id}/models 200), passed through as written: every model file added to the deployment, oldest first.
*/
var zDeploymentModelList = object({
	addEnabled: boolean(),
	models: array(zDeploymentModel)
});
object({
	blobId: string(),
	sizeBytes: bigint().min(BigInt("-9223372036854775808"), { error: "Invalid value: Expected int64 to be >= -9223372036854775808" }).max(BigInt("9223372036854775807"), { error: "Invalid value: Expected int64 to be <= 9223372036854775807" })
});
object({
	error: string(),
	message: string().optional()
});
/**
* comfy-builder's BlobUploadPart, passed through as written.
*/
var zDeploymentModelUploadPart = object({
	expiresAt: datetime(),
	offsetBytes: bigint().min(BigInt("-9223372036854775808"), { error: "Invalid value: Expected int64 to be >= -9223372036854775808" }).max(BigInt("9223372036854775807"), { error: "Invalid value: Expected int64 to be <= 9223372036854775807" }),
	partNumber: int(),
	sizeBytes: bigint().min(BigInt("-9223372036854775808"), { error: "Invalid value: Expected int64 to be >= -9223372036854775808" }).max(BigInt("9223372036854775807"), { error: "Invalid value: Expected int64 to be <= 9223372036854775807" }),
	uploadUrl: string()
});
object({
	blobId: string(),
	deduplicated: boolean(),
	expiresAt: datetime().optional(),
	parts: array(zDeploymentModelUploadPart).optional(),
	uploadUrl: string().optional()
});
object({
	blobId: string(),
	parts: array(zDeploymentModelUploadPart)
});
object({
	blake3: string().optional(),
	filename: string(),
	parts: boolean().optional(),
	reuse: boolean().optional(),
	sha256: string(),
	sizeBytes: bigint().min(BigInt("-9223372036854775808"), { error: "Invalid value: Expected int64 to be >= -9223372036854775808" }).max(BigInt("9223372036854775807"), { error: "Invalid value: Expected int64 to be <= 9223372036854775807" })
});
var zDeploymentNodeCompatibility = object({
	deployment_id: string(),
	missing_node_types: array(string()),
	unknown: boolean()
});
/**
* Which of the posted node types each of the workspace's deployments, and Comfy Cloud, does not have.
*/
var zDeploymentCompatibility = object({
	cloud: zCloudNodeCompatibility,
	deployments: array(zDeploymentNodeCompatibility)
});
object({
	app_version: string().min(1).max(64),
	code_challenge: string().min(43).max(128),
	installation_id: string().min(8).max(128).regex(/^[A-Za-z0-9._-]+$/).optional(),
	platform: string().min(1).max(32)
});
object({
	code: string(),
	expires_in: int(),
	poll_interval: int()
});
object({
	code: string(),
	code_verifier: string().min(43).max(128)
});
object({
	custom_token: string().optional(),
	status: _enum(["pending", "complete"])
});
object({ code: string() });
object({ status: _enum(["redeemed"]) });
object({ custom_token: string() });
/**
* First rejected op in an abort-remainder batch.
*/
var zDocOpFailure = object({
	code: string(),
	index: int(),
	message: string(),
	op_id: string().max(128).optional()
});
var zDocOpsResultData = object({
	applied: array(string()).optional(),
	code: string().optional(),
	failed: zDocOpFailure.optional(),
	lww_dropped: array(string()).optional(),
	message: string().optional(),
	ok: boolean(),
	op_ids: array(string().min(1).max(128)).max(256).optional(),
	seq: bigint().min(BigInt("-9223372036854775808"), { error: "Invalid value: Expected int64 to be >= -9223372036854775808" }).max(BigInt("9223372036854775807"), { error: "Invalid value: Expected int64 to be <= 9223372036854775807" }).optional(),
	skipped: array(string()).optional(),
	v: int().gte(1).lte(1),
	workflow_id: string().min(1).max(128)
});
/**
* Host acknowledgement for a doc_ops batch.
*/
var zDocOpsResultFrame = object({
	data: zDocOpsResultData,
	type: _enum(["doc_ops_result"])
});
var zDocResetData = object({
	actor: string().max(256).optional(),
	lineage_seq: bigint().min(BigInt("-9223372036854775808"), { error: "Invalid value: Expected int64 to be >= -9223372036854775808" }).max(BigInt("9223372036854775807"), { error: "Invalid value: Expected int64 to be <= 9223372036854775807" }),
	seq: bigint().min(BigInt("-9223372036854775808"), { error: "Invalid value: Expected int64 to be >= -9223372036854775808" }).max(BigInt("9223372036854775807"), { error: "Invalid value: Expected int64 to be <= 9223372036854775807" }),
	v: int().gte(1).lte(1),
	workflow_id: string().min(1).max(128)
});
/**
* Host-to-follower lineage break. The follower must resubscribe for fresh state.
*/
var zDocResetFrame = object({
	data: zDocResetData,
	type: _enum(["doc_reset"])
});
var zDocSubscribedData = object({
	code: string().optional(),
	expected_seq: bigint().min(BigInt("-9223372036854775808"), { error: "Invalid value: Expected int64 to be >= -9223372036854775808" }).max(BigInt("9223372036854775807"), { error: "Invalid value: Expected int64 to be <= 9223372036854775807" }).optional(),
	lineage_seq: bigint().min(BigInt("-9223372036854775808"), { error: "Invalid value: Expected int64 to be >= -9223372036854775808" }).max(BigInt("9223372036854775807"), { error: "Invalid value: Expected int64 to be <= 9223372036854775807" }).optional(),
	message: string().optional(),
	ok: boolean(),
	seq: bigint().min(BigInt("-9223372036854775808"), { error: "Invalid value: Expected int64 to be >= -9223372036854775808" }).max(BigInt("9223372036854775807"), { error: "Invalid value: Expected int64 to be <= 9223372036854775807" }).optional(),
	v: int().gte(1).lte(1),
	workflow_id: string().min(1).max(128)
});
/**
* Server acknowledgement for a doc_subscribe request.
*/
var zDocSubscribedFrame = object({
	data: zDocSubscribedData,
	type: _enum(["doc_subscribed"])
});
var zDocUpdateData = object({
	actor: string().max(256).optional(),
	lineage_seq: bigint().min(BigInt("-9223372036854775808"), { error: "Invalid value: Expected int64 to be >= -9223372036854775808" }).max(BigInt("9223372036854775807"), { error: "Invalid value: Expected int64 to be <= 9223372036854775807" }),
	op_ids: array(string().min(1).max(128)).max(256).optional(),
	seq: bigint().min(BigInt("-9223372036854775808"), { error: "Invalid value: Expected int64 to be >= -9223372036854775808" }).max(BigInt("9223372036854775807"), { error: "Invalid value: Expected int64 to be <= 9223372036854775807" }),
	update_b64: string(),
	v: int().gte(1).lte(1),
	workflow_id: string().min(1).max(128)
});
/**
* Host-to-follower incremental Yjs document update.
*/
var zDocUpdateFrame = object({
	data: zDocUpdateData,
	type: _enum(["doc_update"])
});
object({
	resource: _enum(["partner-node"]).optional(),
	workspace_id: string().optional()
});
object({
	expires_at: datetime().optional(),
	url: string()
});
object({
	content: string().optional(),
	metadata: record(string(), unknown()).optional(),
	rating: int().gte(1).lte(5).optional(),
	type: _enum([
		"missing_nodes",
		"general",
		"missing_models"
	])
});
record(string(), unknown());
object({
	name: string().optional(),
	source_version: int()
});
/**
* Individual file entry within a full user data response.
*/
var zGetUserDataResponseFullFile = object({
	modified: bigint().min(BigInt("-9223372036854775808"), { error: "Invalid value: Expected int64 to be >= -9223372036854775808" }).max(BigInt("9223372036854775807"), { error: "Invalid value: Expected int64 to be <= 9223372036854775807" }).optional(),
	path: string().optional(),
	size: int().optional()
});
array(zGetUserDataResponseFullFile);
/**
* The union of setting keys this server accepts. Published as an enum so clients cannot address a key the registry does not know.
*/
var zGlobalSettingKey = _enum(["Comfy.AgentPanel.ConsentAccepted"]);
/**
* The last-changed timestamp every stored setting carries.
*/
var zGlobalSettingUpdatedAt = object({ updated_at: datetime() });
object({
	data: string(),
	info: object({ node_pack: string() }),
	name: string(),
	source: string()
});
/**
* Metadata for a global subgraph blueprint (without full data)
*/
var zGlobalSubgraphInfo = object({
	data: string().optional(),
	info: object({ node_pack: string() }),
	name: string(),
	source: string()
});
/**
* History entry with full prompt data. The workflow graph (extra_data.extra_pnginfo) is omitted from records persisted after it stopped being stored; older records may still contain it.
*/
var zHistoryDetailEntry = object({
	meta: record(string(), unknown()).optional(),
	outputs: record(string(), unknown()).optional(),
	prompt: object({
		extra_data: record(string(), unknown()).optional(),
		outputs_to_execute: array(string()).optional(),
		priority: number().optional(),
		prompt: record(string(), unknown()).optional(),
		prompt_id: string().optional()
	}).optional(),
	status: record(string(), unknown()).optional()
});
record(string(), zHistoryDetailEntry);
/**
* History entry with prompt_id and execution data
*/
var zHistoryEntry = object({
	create_time: bigint().min(BigInt("-9223372036854775808"), { error: "Invalid value: Expected int64 to be >= -9223372036854775808" }).max(BigInt("9223372036854775807"), { error: "Invalid value: Expected int64 to be <= 9223372036854775807" }).optional(),
	meta: record(string(), unknown()).optional(),
	outputs: record(string(), unknown()).optional(),
	prompt: object({
		extra_data: record(string(), unknown()).optional(),
		priority: number().optional(),
		prompt_id: string().optional()
	}).optional(),
	prompt_id: string(),
	status: record(string(), unknown()).optional(),
	workflow_id: string().optional()
});
object({
	clear: boolean().optional(),
	delete: array(string()).optional()
});
object({ history: array(zHistoryEntry) });
object({
	amount_cents: bigint().min(BigInt("-9223372036854775808"), { error: "Invalid value: Expected int64 to be >= -9223372036854775808" }).max(BigInt("9223372036854775807"), { error: "Invalid value: Expected int64 to be <= 9223372036854775807" }),
	auto_top_up: zAcceptedAutoTopUpSettings.optional(),
	auto_top_up_activation: zAutoTopUpActivation.optional(),
	auto_top_up_activation_reason: zAutoTopUpActivationReason.optional(),
	payment_amount_cents: bigint().min(BigInt("-9223372036854775808"), { error: "Invalid value: Expected int64 to be >= -9223372036854775808" }).max(BigInt("9223372036854775807"), { error: "Invalid value: Expected int64 to be <= 9223372036854775807" }).nullable(),
	session_id: string(),
	state: _enum([
		"open",
		"payment_processing",
		"credits_applying",
		"fulfilled",
		"expired",
		"failed"
	])
});
/**
* Durable discovery record only. Fetch the session endpoint for current payment and credit-fulfillment state; a summary proves neither. An unavailable session remains discoverable without hiding other rows.
*
*/
var zHostedTopupCheckoutSummary = object({
	amount_cents: bigint().min(BigInt("-9223372036854775808"), { error: "Invalid value: Expected int64 to be >= -9223372036854775808" }).max(BigInt("9223372036854775807"), { error: "Invalid value: Expected int64 to be <= 9223372036854775807" }),
	created_at: datetime(),
	session_id: string()
});
object({
	checkouts: array(zHostedTopupCheckoutSummary),
	next_cursor: string().nullable()
});
object({
	content_type: string(),
	filename: string()
});
object({
	public_url: string(),
	token: string(),
	upload_url: string()
});
/**
* Metadata for a single Hub label.
*/
var zHubLabelInfo = object({
	description: string().optional(),
	display_name: string(),
	name: string(),
	type: _enum([
		"tag",
		"model",
		"custom_node"
	])
});
object({ labels: array(zHubLabelInfo) });
/**
* Full public profile for a Hub creator.
*/
var zHubProfile = object({
	avatar_url: string().optional(),
	description: string().optional(),
	display_name: string().optional(),
	username: string(),
	website_urls: array(string()).optional()
});
/**
* Abbreviated Hub profile used in workflow listings.
*/
var zHubProfileSummary = object({
	avatar_url: string().optional(),
	display_name: string().optional(),
	username: string()
});
object({
	available: boolean(),
	suggestions: array(string()).optional(),
	username: string(),
	validation_error: string().optional()
});
/**
* Public workflow status. NULL in the database is represented as pending in API responses.
*/
var zHubWorkflowStatus = _enum([
	"pending",
	"approved",
	"rejected",
	"deprecated"
]);
/**
* Entry in the curated workflow template gallery shown on the home page.
*/
var zHubWorkflowTemplateEntry = object({
	contentTemplate: string().optional(),
	date: string().optional(),
	description: string().optional(),
	extendedDescription: string().optional(),
	faqItems: array(object({
		answer: string(),
		question: string()
	})).optional(),
	howToUse: array(string()).optional(),
	includeOnDistributions: array(string()).optional(),
	io: object({
		inputs: array(record(string(), unknown())).optional(),
		outputs: array(record(string(), unknown())).optional()
	}).optional(),
	isApp: boolean(),
	isEssential: boolean().optional(),
	logos: array(record(string(), unknown())).optional(),
	mediaSubtype: string().optional(),
	mediaType: string().optional(),
	metaDescription: string().optional(),
	models: array(string()).optional(),
	name: string(),
	openSource: boolean().optional(),
	profile: zHubProfileSummary.optional(),
	requiresCustomNodes: array(string()).optional(),
	searchRank: bigint().min(BigInt("-9223372036854775808"), { error: "Invalid value: Expected int64 to be >= -9223372036854775808" }).max(BigInt("9223372036854775807"), { error: "Invalid value: Expected int64 to be <= 9223372036854775807" }).optional(),
	shareId: string().optional(),
	size: bigint().min(BigInt("-9223372036854775808"), { error: "Invalid value: Expected int64 to be >= -9223372036854775808" }).max(BigInt("9223372036854775807"), { error: "Invalid value: Expected int64 to be <= 9223372036854775807" }).optional(),
	status: zHubWorkflowStatus,
	suggestedUseCases: array(string()).optional(),
	tags: array(string()).optional(),
	thumbnailComparisonUrl: string().optional(),
	thumbnailUrl: string().optional(),
	thumbnailVariant: string().optional(),
	title: string(),
	tutorialUrl: string().optional(),
	usage: bigint().min(BigInt("-9223372036854775808"), { error: "Invalid value: Expected int64 to be >= -9223372036854775808" }).max(BigInt("9223372036854775807"), { error: "Invalid value: Expected int64 to be <= 9223372036854775807" }).optional(),
	vram: bigint().min(BigInt("-9223372036854775808"), { error: "Invalid value: Expected int64 to be >= -9223372036854775808" }).max(BigInt("9223372036854775807"), { error: "Invalid value: Expected int64 to be <= 9223372036854775807" }).optional()
});
object({
	published_asset_ids: array(string()),
	share_id: string().nullish()
});
object({ assets: array(zAssetInfo) });
/**
* Result of redeeming an input-image upload grant. Identical in shape to
* the POST /api/upload/image response.
*
*/
var zInputUploadResponse = object({
	name: string(),
	subfolder: string(),
	type: string()
});
object({ content_type: string().max(64) });
/**
* Response for POST /api/jobs/{job_id}/cancel. Returned on both fresh cancels and idempotent no-ops.
*/
var zJobCancelResponse = object({ cancelled: boolean() });
/**
* The deployment a job ran on and the Release it ran, as they were when the job was sent: deployment_id and release_id stay the same after the deployment is updated to another Release or deleted. build_name and release_version are read from comfy-builder when the job is read, so a renamed Build shows its new name within a few minutes.
*/
var zJobDeployment = object({
	build_name: string().optional(),
	deployment_id: string(),
	name: string().optional(),
	release_id: string(),
	release_version: int().optional()
});
/**
* Where one executed node ran and where its output is shown, as ComfyUI
* records it in the history `meta`. Live `executed` messages carry the
* same `display_node`.
*
*/
var zJobExecutionMetaEntry = object({
	display_node: string().optional(),
	node_id: string().optional(),
	parent_node: string().nullish(),
	real_node_id: string().optional()
});
/**
* A budget as billing reported it when a job was held. Every caller who can read the job gets `scope_kind`, `resets_at` and `set_by`. The identifiers, the mode and the amounts are present only for an Owner of the job's workspace; their absence means the caller may not see them, never zero.
*/
var zJobHeldBudget = object({
	id: string().optional(),
	limit_credits: bigint().min(BigInt("-9223372036854775808"), { error: "Invalid value: Expected int64 to be >= -9223372036854775808" }).max(BigInt("9223372036854775807"), { error: "Invalid value: Expected int64 to be <= 9223372036854775807" }).optional(),
	limit_micro_usd: bigint().min(BigInt("-9223372036854775808"), { error: "Invalid value: Expected int64 to be >= -9223372036854775808" }).max(BigInt("9223372036854775807"), { error: "Invalid value: Expected int64 to be <= 9223372036854775807" }).optional(),
	mode: string().optional(),
	resets_at: datetime(),
	scope_id: string().optional(),
	scope_kind: string(),
	set_by: string(),
	spent_credits: bigint().min(BigInt("-9223372036854775808"), { error: "Invalid value: Expected int64 to be >= -9223372036854775808" }).max(BigInt("9223372036854775807"), { error: "Invalid value: Expected int64 to be <= 9223372036854775807" }).optional(),
	spent_micro_usd: bigint().min(BigInt("-9223372036854775808"), { error: "Invalid value: Expected int64 to be >= -9223372036854775808" }).max(BigInt("9223372036854775807"), { error: "Invalid value: Expected int64 to be <= 9223372036854775807" }).optional()
});
/**
* The facts the queue shows for a job held by a budget decision: why it is held, the budget that stopped it, and whether the caller may resume it. The client renders these as received and derives none of them from the caller's role.
*/
var zJobBudgetHold = object({
	budget: zJobHeldBudget.optional(),
	can_resume: boolean(),
	reason: string()
});
/**
* An asset produced by a job, enriched with the per-output node context
* (`node_id`, `output_key`, `output_index`) correlated from the job's
* execution outputs by content hash. The node-context fields are null
* when the asset cannot be matched to an output entry.
*
*/
var zJobOutputAsset = object({
	created_at: datetime(),
	hash: string().regex(/^blake3:[a-f0-9]{64}$/).optional(),
	id: uuid(),
	mime_type: string().optional(),
	name: string(),
	node_id: string().nullish(),
	output_index: int().nullish(),
	output_key: string().nullish(),
	preview_url: string().optional(),
	size: bigint().min(BigInt("-9223372036854775808"), { error: "Invalid value: Expected int64 to be >= -9223372036854775808" }).max(BigInt("9223372036854775807"), { error: "Invalid value: Expected int64 to be <= 9223372036854775807" }).optional()
});
object({
	assigned_inference: string().nullish(),
	created_at: datetime(),
	error_message: string().nullish(),
	id: uuid(),
	last_state_update: datetime().optional(),
	status: _enum([
		"submitted",
		"preprocessing",
		"queued_limited",
		"queued_waiting",
		"held_budget",
		"allocated",
		"preparing",
		"pending_execution",
		"executing",
		"executed",
		"cancel_requested",
		"cancel_pending",
		"erroring",
		"cancelling_preparing",
		"cancelled",
		"non_retryable_error",
		"error",
		"lost",
		"success",
		"waiting_to_dispatch",
		"pending",
		"in_progress",
		"completed"
	]),
	updated_at: datetime()
});
object({ job_ids: array(uuid()).min(1).max(100) });
/**
* Response for POST /api/jobs/cancel.
*/
var zJobsCancelResponse = object({ cancelled: array(string()) });
/**
* A single JSON Web Key entry within a JWKS response.
*/
var zJwkKey = object({
	alg: string(),
	crv: string(),
	kid: string(),
	kty: string(),
	use: string(),
	x: string(),
	y: string()
});
object({ keys: array(zJwkKey) });
/**
* Reference to a Hub label by ID.
*/
var zLabelRef = object({
	display_name: string(),
	name: string()
});
/**
* Full Hub workflow detail including versions, assets, and statistics.
*/
var zHubWorkflowDetail = object({
	assets: array(zAssetInfo),
	custom_nodes: array(zLabelRef).optional(),
	description: string().optional(),
	is_app: boolean(),
	metadata: record(string(), unknown()).optional(),
	models: array(zLabelRef).optional(),
	name: string(),
	profile: zHubProfileSummary,
	publish_time: datetime().nullish(),
	sample_image_urls: array(string()).optional(),
	share_id: string(),
	status: zHubWorkflowStatus,
	tags: array(zLabelRef).optional(),
	thumbnail_comparison_url: string().optional(),
	thumbnail_type: _enum([
		"image",
		"video",
		"image_comparison"
	]).optional(),
	thumbnail_url: string().optional(),
	tutorial_url: string().optional(),
	workflow_id: string(),
	workflow_json: record(string(), unknown())
});
/**
* Abbreviated Hub workflow metadata used in search and listing results.
*/
var zHubWorkflowSummary = object({
	custom_nodes: array(zLabelRef).optional(),
	description: string().optional(),
	is_app: boolean(),
	metadata: record(string(), unknown()).optional(),
	models: array(zLabelRef).optional(),
	name: string(),
	profile: zHubProfileSummary,
	publish_time: datetime().nullish(),
	sample_image_urls: array(string()).optional(),
	share_id: string(),
	status: zHubWorkflowStatus,
	tags: array(zLabelRef).optional(),
	thumbnail_comparison_url: string().optional(),
	thumbnail_type: _enum([
		"image",
		"video",
		"image_comparison"
	]).optional(),
	thumbnail_url: string().optional(),
	tutorial_url: string().optional()
});
object({
	next_cursor: string().optional(),
	workflows: array(union([zHubWorkflowSummary, zHubWorkflowDetail]))
});
object({
	events: array(zAccessEvent),
	pagination: zAccessEventsPagination
});
/**
* Paginated list of assets belonging to the authenticated user.
*/
var zListAssetsResponse = object({
	assets: array(zAsset),
	has_more: boolean(),
	next_cursor: string().optional(),
	total: int()
});
/**
* 400 for a missing `filename` or a `res` that is not a number, on the media routes served outside the generated wrapper.
*/
var zMediaQueryError = object({ error: string() });
/**
* The `data` of a model_download WebSocket event: the latest state of one model file a Cloud job on a deployment downloads before ComfyUI starts it. Sent by the deployment's worker (services/comfy-deploy/containerruntime worker.py, _ModelNews) only when the job asked for live progress, for each file the job fetches and never for a file the release ships, all before the job's execution_start. A failed file ends the job: no other source is tried and the job is not retried, so its execution_error (or execution_interrupted, when a cancel was in flight) follows. New fields may be added; a client ignores the ones it does not read.
*/
var zModelDownloadData = object({
	bytes_downloaded: int(),
	bytes_total: int().nullable(),
	count: int(),
	dir: string(),
	index: int(),
	name: string(),
	progress: number().nullable(),
	prompt_id: string(),
	status: string(),
	workflow_id: string().optional()
});
object({
	data: zModelDownloadData,
	type: _enum(["model_download"])
});
/**
* Represents a model file with metadata
*/
var zModelFile = object({
	name: string(),
	pathIndex: int()
});
/**
* Represents a folder containing models
*/
var zModelFolder = object({
	folders: array(string()),
	name: string()
});
/**
* Optional client observations. Invalid values are discarded without refusing the upload.
* Unknown or absent client becomes unknown. Missing resumed stays unknown; choosing resumable mode
* does not mean recovery. Start ignores resumed. Older servers ignore this entire object.
*
*/
var zModelUploadAnalytics = object({
	client: string().optional(),
	resumed: boolean().optional()
});
/**
* Where and how the browser sends a model file's bytes (POST /api/assets/uploads).
*/
var zModelUploadStarted = object({
	chunk_size_bytes: bigint().min(BigInt("-9223372036854775808"), { error: "Invalid value: Expected int64 to be >= -9223372036854775808" }).max(BigInt("9223372036854775807"), { error: "Invalid value: Expected int64 to be <= 9223372036854775807" }).optional(),
	expires_at: datetime(),
	headers: record(string(), string()),
	max_size_bytes: bigint().min(BigInt("-9223372036854775808"), { error: "Invalid value: Expected int64 to be >= -9223372036854775808" }).max(BigInt("9223372036854775807"), { error: "Invalid value: Expected int64 to be <= 9223372036854775807" }),
	method: _enum(["PUT"]),
	upload_analytics_version: int().optional(),
	upload_id: uuid(),
	upload_mode: _enum(["resumable"]).optional(),
	upload_url: string()
});
object({
	client: string(),
	model_folder: string(),
	reason: _enum([
		"network",
		"http",
		"session_expired",
		"file_changed",
		"file_unreadable",
		"canceled",
		"unknown"
	]),
	resumed: boolean().optional(),
	size_bytes: bigint().gte(BigInt(1)).lte(BigInt(26843545600))
});
/**
* The next charge to the card on file, as Stripe's invoice preview reported it, after proration, discounts, tax and account credit.
*/
var zNextCharge = object({
	amount: bigint().min(BigInt("-9223372036854775808"), { error: "Invalid value: Expected int64 to be >= -9223372036854775808" }).max(BigInt("9223372036854775807"), { error: "Invalid value: Expected int64 to be <= 9223372036854775807" }),
	currency: string(),
	date: datetime(),
	reflects_scheduled_change: boolean()
});
/**
* Metadata describing a single ComfyUI node type and its inputs/outputs.
*/
var zNodeInfo = object({
	api_node: boolean().optional(),
	category: string().optional(),
	deprecated: boolean().optional(),
	description: string().optional(),
	display_name: string().optional(),
	experimental: boolean().optional(),
	input: record(string(), unknown()).optional(),
	input_order: record(string(), array(string())).optional(),
	name: string().optional(),
	output: array(string()).optional(),
	output_is_list: array(boolean()).optional(),
	output_name: array(string()).optional(),
	output_node: boolean().optional(),
	output_tooltips: array(string()).optional(),
	python_module: string().optional()
});
object({
	authorization_endpoint: url(),
	code_challenge_methods_supported: array(string()),
	grant_types_supported: array(string()),
	issuer: url(),
	jwks_uri: url(),
	registration_endpoint: url().optional(),
	response_types_supported: array(string()),
	scopes_supported: array(string()).optional(),
	token_endpoint: url(),
	token_endpoint_auth_methods_supported: array(string())
});
object({ redirect_url: url() });
/**
* One workspace option presented in the OAuth consent challenge. Promoted to a named schema so the generated Go type is referenceable in handlers and tests rather than re-declared as an anonymous struct at every callsite.
*
*/
var zOAuthConsentChallengeWorkspace = object({
	id: string(),
	name: string(),
	role: _enum(["owner", "member"]),
	type: _enum(["personal", "team"])
});
/**
* The platform this authorization code will be delivered to, when the
* request's validated redirect_uri is one of a known platform's own OAuth
* callbacks (ChatGPT, Claude, Cursor). Derived server-side ONLY from the
* redirect_uri this request was byte-matched against at GET time —
* never from the registrant-supplied client_name — against a
* version-controlled registry of exact callbacks and anchored callback
* patterns (no host-only or prefix matching). Present only on `dynamic`
* clients; omitted for first-party clients and for any redirect that is
* not a registered platform callback. It verifies the destination
* platform, NOT that the registrant is that platform's own app (any
* connector on the platform can hold such a callback, and any local
* process can listen on Cursor's loopback callback or claim its
* `cursor://` scheme), so consumers should label it by `display_name`
* and still show the redirect host.
* `client_display_name` is unchanged and remains registrant-supplied.
*
*/
var zOAuthConsentVerifiedClient = object({
	display_name: string(),
	platform: _enum([
		"chatgpt",
		"claude",
		"cursor"
	])
});
object({
	client_display_name: string(),
	client_provenance: _enum(["first_party", "dynamic"]),
	csrf_token: string(),
	oauth_request_id: uuid(),
	redirect_uri: url(),
	resource_display_name: string(),
	scopes: array(string()),
	verified_client: zOAuthConsentVerifiedClient.optional(),
	workspaces: array(zOAuthConsentChallengeWorkspace)
});
object({
	authorization_servers: array(url()),
	bearer_methods_supported: array(string()).optional(),
	resource: url(),
	scopes_supported: array(string())
});
/**
* RFC 7591 §3.2.2 error response.
*/
var zOAuthRegisterError = object({
	error: _enum(["invalid_redirect_uri", "invalid_client_metadata"]),
	error_description: string().nullish()
});
object({
	application_type: _enum(["native", "web"]).optional(),
	client_name: string().max(100).optional(),
	client_uri: string().nullish(),
	contacts: array(string()).nullish(),
	grant_types: array(_enum(["authorization_code", "refresh_token"])).optional(),
	jwks: record(string(), unknown()).nullish(),
	jwks_uri: string().nullish(),
	logo_uri: string().nullish(),
	policy_uri: string().nullish(),
	redirect_uris: array(string()).min(1).max(5),
	resource_grants: record(string(), array(string())).nullish(),
	response_types: array(_enum(["code"])).optional(),
	scope: string().nullish(),
	software_id: string().nullish(),
	software_version: string().nullish(),
	token_endpoint_auth_method: string().optional(),
	tos_uri: string().nullish()
});
object({
	application_type: _enum(["native", "web"]),
	client_id: string(),
	client_id_issued_at: bigint().min(BigInt("-9223372036854775808"), { error: "Invalid value: Expected int64 to be >= -9223372036854775808" }).max(BigInt("9223372036854775807"), { error: "Invalid value: Expected int64 to be <= 9223372036854775807" }),
	client_name: string().optional(),
	grant_types: array(string()),
	redirect_uris: array(string()),
	response_types: array(string()),
	token_endpoint_auth_method: _enum(["none"])
});
/**
* RFC 6749 §5.2 error response.
*/
var zOAuthTokenError = object({
	error: string(),
	error_description: string().optional()
});
/**
* RFC 6749 §5.1 successful token response.
*/
var zOAuthTokenResponse = object({
	access_token: string(),
	expires_in: int(),
	refresh_token: string(),
	scope: string(),
	token_type: _enum(["Bearer"])
});
/**
* Pagination metadata included in list responses. Supports both legacy
* offset/limit pagination and cursor-based pagination. When cursor-based
* pagination is used, `next_cursor` is the primary pagination token and
* `offset`/`total` may be zero.
*
*/
var zPaginationInfo = object({
	has_more: boolean(),
	limit: int().gte(1),
	next_cursor: string().optional(),
	offset: int().gte(0),
	total: int().gte(0)
});
/**
* A paginated page of the caller's agent threads.
*/
var zAgentThreadListResponse = object({
	pagination: zPaginationInfo,
	threads: array(zAgentThreadSummary)
});
object({
	assets: array(zJobOutputAsset),
	job_id: uuid(),
	pagination: zPaginationInfo
});
object({
	flow_type: _enum(["", "payment_method_update"]).optional(),
	return_url: string().optional()
});
/**
* Response containing a redirect URL to the payment portal.
*/
var zPaymentPortalResponse = object({ url: string() });
/**
* An outstanding workspace invitation that has not yet been accepted.
*/
var zPendingInvite = object({
	email: email(),
	expires_at: datetime(),
	id: string(),
	invited_at: datetime(),
	token: string().optional()
});
object({ invites: array(zPendingInvite) });
object({ deployment_id: string() });
/**
* Action for this exact plan and billing interval. Render as received. Subscribe starts or resumes checkout, change changes the plan now, reactivate removes a scheduled cancellation, downgrade schedules a reduction at the billing boundary, and none disables the choice. This is presentation guidance, not authorization; writes recheck policy.
*/
var zPlanAction = _enum([
	"subscribe",
	"change",
	"reactivate",
	"downgrade",
	"none"
]);
/**
* Why action is none. Permission refusals precede sales management, parked and running operations, a scheduled successor, transition restrictions, and seats. Scheduled successors include effective_at in denied_reason_params. Unknown or unavailable state fails closed with billing_state_unknown. Absent for an actionable choice.
*/
var zPlanActionDeniedReason = _enum([
	"not_a_member",
	"not_workspace_owner",
	"not_original_owner",
	"sales_managed",
	"billing_operation_parked",
	"billing_operation_in_progress",
	"subscription_change_in_progress",
	"annual_to_monthly_unsupported",
	"same_plan",
	"incompatible_transition",
	"exceeds_max_seats",
	"billing_state_unknown"
]);
var zPlanActionDeniedReasonParams = object({ effective_at: datetime().optional() });
/**
* Why a plan is unavailable. Present exactly when available is false and
* absent when it is true. Only the first reason that applies is reported,
* in the order below. Render the value as received; do not recompute it.
* same_plan: (a) Why can this plan not be picked? (b) It is the plan the workspace is already on. (c) Absent means the plan is not the current one. (d) Not a refusal of a different plan; see incompatible_transition. (e) The plan slug equals the slug of the workspace's active subscription.
* incompatible_transition: (a) Why is this plan closed for the workspace's current plan? (b) The transition rules never allow it: the Free plan, which is provisioned only through free-tier eligibility, or a switch into the Founders plan. (c) Absent means no such rule applies. (d) Not a temporary state, and not billing_operation_in_progress, billing_operation_parked or annual_to_monthly_unsupported. (e) The target is the Free plan, or the transition matrix refuses the pair for a reason other than annual_to_monthly_unsupported.
* billing_operation_in_progress: (a) Why can no other plan be picked for now? (b) A subscription-changing billing operation is running for the workspace's active subscription. It settles on its own, so a client may say that plans will be available again shortly. (c) Absent means no such operation is running. (d) Not billing_operation_parked, which does not clear on its own, not a successor already scheduled for a future billing boundary, and not a seat problem. (e) The workspace has a non-scheduled active subscription and a subscription-changing billing operation is running and none is parked.
* billing_operation_parked: (a) Why can no other plan be picked until support steps in? (b) A subscription-changing billing operation is parked for reconciliation for the workspace's active subscription: it is either paid but credits not granted, or a replacement subscription that could not finish superseding the old one. It does not clear on its own, so a client must route the user to support and never imply a wait. (c) Absent means no operation is parked. (d) Not billing_operation_in_progress, which settles on its own, not a successor already scheduled for a future billing boundary, and not a seat problem. (e) The workspace has a non-scheduled active subscription and a subscription-changing billing operation is parked; reported instead of billing_operation_in_progress when both exist.
* annual_to_monthly_unsupported: (a) Why can a monthly plan not be chosen from an annual plan? (b) The annual commitment binds, so a move to a higher-tier monthly plan is not supported before the term ends. (c) Absent means the transition is not an annual to higher-tier monthly move. (d) Not a downgrade, which is allowed and scheduled, and not incompatible_transition. (e) The transition matrix refuses the pair with its annual-to-monthly tier upgrade rule.
* exceeds_max_seats: (a) Why is this plan closed to a workspace with many people? (b) The occupied seats exceed the plan's seat limit, counted as the subscribe request counts them: a team plan counts members plus unexpired pending invitations, any other plan counts members alone. (c) Absent means the occupied seats fit the plan. (d) Not a pending-invitation count for non-team plans, where an invitation does not occupy a seat. (e) For a team plan, members + pending invitations is greater than the seat limit; for any other plan, members is greater than the seat limit; a positive workspace override replaces the plan default in both cases.
* requires_team and requires_personal are part of this enum but are not reported today.
*/
var zPlanAvailabilityReason = _enum([
	"same_plan",
	"incompatible_transition",
	"billing_operation_in_progress",
	"billing_operation_parked",
	"annual_to_monthly_unsupported",
	"exceeds_max_seats",
	"requires_team",
	"requires_personal"
]);
/**
* Availability and eligibility information for a billing plan.
*/
var zPlanAvailability = object({
	available: boolean(),
	reason: zPlanAvailabilityReason.optional()
});
/**
* A project named by a plan change.
*/
var zPlanChangeProject = object({
	id: string(),
	name: string()
});
var zPlanFeatureItem = object({
	key: _enum([
		"shortRuntime",
		"longRuntime",
		"addCredits",
		"importModels",
		"sharedCreditPool",
		"membersUpTo",
		"perMemberCreditLimits",
		"memberSpendAuditing",
		"sharedWorkflowsAssets",
		"projects"
	]),
	params: object({ count: bigint().gte(BigInt(1)).max(BigInt("9223372036854775807"), { error: "Invalid value: Expected int64 to be <= 9223372036854775807" }) }).optional(),
	status: _enum(["available", "coming_soon"]),
	text: string()
});
/**
* What a plan change does to the workspace's projects, judged by the same rule that freezes them. It answers whether the downgrade confirmation must name projects that freeze, or say that nothing freezes and only new projects are blocked. The change applies when the plan change takes effect (effective_at on the preview, the end date for a cancellation). Both fields empty or false means the change does nothing to projects and needs no projects confirmation. It is not a permission: subscribe and cancel do not check it, and it does not say who may manage projects.
*/
var zPlanProjectChange = object({
	freezes_projects: array(zPlanChangeProject),
	over_project_limit: boolean()
});
/**
* Summary of seat costs based on current workspace members
*/
var zPlanSeatSummary = object({
	seat_count: int(),
	total_cost_cents: bigint().min(BigInt("-9223372036854775808"), { error: "Invalid value: Expected int64 to be >= -9223372036854775808" }).max(BigInt("9223372036854775807"), { error: "Invalid value: Expected int64 to be <= 9223372036854775807" }),
	total_credits_cents: bigint().min(BigInt("-9223372036854775808"), { error: "Invalid value: Expected int64 to be >= -9223372036854775808" }).max(BigInt("9223372036854775807"), { error: "Invalid value: Expected int64 to be <= 9223372036854775807" })
});
/**
* comfy-deploy's or comfy-builder's answer, passed through as written; its shape is that service's. Their refusals are `{error, message}` (Echo's own only `message`) and never carry `code`.
*/
var zPlatformPassthroughBody = record(string(), unknown());
/**
* Request body for previewing the cost of a plan subscription change.
*/
var zPreviewSubscribeRequest = object({
	checkout_attempt_id: string().optional(),
	plan_slug: string(),
	promotion_code: string().optional(),
	team_credit_stop_id: string().optional()
});
/**
* Identity of the workspace-bound terminal subscription, not a checkout target or permission to resubscribe. Historical identity is independent of current plan availability and pricing.
*/
var zPreviousPlan = object({
	plan_slug: string(),
	team_credit_stop_id: string().optional()
});
/**
* What the caller may do to one project member, from the same checks the member routes make. Render each as received; do not rebuild them from `my_role`, `permissions` or the workspace role. Read them per row: a rule may depend on the member. Neither is permission to add someone; that is `GET /api/projects/{id}/member-candidates`.
*/
var zProjectMemberCapabilities = object({
	can_change_role: boolean(),
	can_remove: boolean()
});
/**
* `permission_denied`: the caller does not manage the project's members (`project.members` write). `project_frozen`: the project is frozen and takes no role changes; it still takes removals. New values may be added.
*/
var zProjectMemberDenialReason = _enum(["permission_denied", "project_frozen"]);
/**
* Why a capability is false, keyed by the capability. The value names the rule that refused, not wording: the client owns the message. A missing key is not a grant.
*/
var zProjectMemberDenials = object({
	can_change_role: zProjectMemberDenialReason.optional(),
	can_remove: zProjectMemberDenialReason.optional()
});
/**
* What the caller may do with one kind of thing in a project. `write` includes `read`. On things that belong to one person (runs, assets, usage) the level carries a scope: `_own` covers what the caller created and `_all` covers everyone's, and `_all` includes `_own`.
*/
var zProjectPermissionLevel = _enum([
	"read",
	"write",
	"read_own",
	"read_all",
	"write_own",
	"write_all"
]);
/**
* The caller's permissions in this project, for showing and hiding actions. Render each as received; do not rebuild them from `my_role` or the workspace role. An absent key means no access. Each write is checked again by the server.
*/
var zProjectPermissions = object({
	project: zProjectPermissionLevel.optional(),
	"project.assets": zProjectPermissionLevel.optional(),
	"project.deployments": zProjectPermissionLevel.optional(),
	"project.members": zProjectPermissionLevel.optional(),
	"project.queue": zProjectPermissionLevel.optional(),
	"project.usage": zProjectPermissionLevel.optional(),
	"project.workflow": zProjectPermissionLevel.optional()
});
/**
* Why the caller may not create a project. `permission_denied`: the caller does not hold `workspace.projects` write (only owners and Workspace admins do), whatever the workspace's limit; hide "New project" rather than show a limit. A create answers 403 `permission_denied`. `limit_reached`: the caller may create projects but the workspace has as many as its plan allows; show the project limit and a way to change plans. A create answers 409 `project_limit_reached`. `frozen`: the caller may create projects but the workspace's plan no longer includes Projects, so its projects are read-only and none can be created until the plan includes Projects again. A create answers 403 `projects_not_available`. A caller without permission is answered `permission_denied` even when the workspace is also at its limit or frozen. Treat a value not listed here as "may not create".
*/
var zProjectQuotaCreateDenialReason = _enum([
	"permission_denied",
	"limit_reached",
	"frozen"
]);
/**
* Why a quota fact is false, keyed by the fact. The value names the rule that refused, not wording: the client owns the message. A missing key is not a grant.
*/
var zProjectQuotaDenials = object({ can_create: zProjectQuotaCreateDenialReason.optional() });
/**
* How many projects the workspace may have and has.
*/
var zProjectQuota = object({
	active: int(),
	can_create: boolean(),
	denied_reasons: zProjectQuotaDenials.optional(),
	max_active: int()
});
/**
* A person's role in one project. A Runner runs existing workflows. A Builder also creates and edits workflows. A Project admin also manages the project, its members and its deployments.
*/
var zProjectRole = _enum([
	"runner",
	"builder",
	"project_admin"
]);
/**
* A private, invite-only space inside a workspace, or the workspace's default project.
*/
var zProject = object({
	create_time: datetime(),
	created_by_user_id: string().optional(),
	description: string().optional(),
	id: string(),
	is_default: boolean(),
	member_count: int().gte(0).optional(),
	my_role: zProjectRole.optional(),
	name: string(),
	permissions: zProjectPermissions,
	shared_cloud_allowed: boolean(),
	update_time: datetime(),
	workspace_id: string(),
	writable: boolean()
});
object({
	projects: array(zProject),
	projects_in_use: boolean(),
	quota: zProjectQuota
});
/**
* A person in a project, with their project role.
*/
var zProjectMember = object({
	added_by_user_id: string().optional(),
	capabilities: zProjectMemberCapabilities.optional(),
	create_time: datetime(),
	denied_reasons: zProjectMemberDenials.optional(),
	email: string(),
	name: string(),
	role: zProjectRole,
	user_id: string()
});
/**
* A workspace member to add to a project, with their project role.
*/
var zProjectMemberInput = object({
	role: zProjectRole,
	user_id: string()
});
object({
	description: string().max(500).optional(),
	members: array(zProjectMemberInput).optional(),
	name: string().min(1).max(80),
	shared_cloud_allowed: boolean().optional().default(true)
});
/**
* How someone reaches every project of the workspace through their workspace role: as an owner, or as a Workspace admin. Either acts as a Project admin in the project. Not a project role, and not a membership: they cannot be removed from the project or given a role there; that is a change to their workspace role.
*/
var zProjectWorkspaceAccess = _enum(["workspace_owner", "workspace_admin"]);
/**
* A workspace member the caller may add to the project.
*/
var zProjectMemberCandidate = object({
	email: string(),
	name: string(),
	roles: array(zProjectRole),
	user_id: string(),
	workspace_access: zProjectWorkspaceAccess.optional()
});
object({ candidates: array(zProjectMemberCandidate) });
/**
* A person who reaches the project through their workspace role.
*/
var zProjectWorkspaceAccessMember = object({
	access: zProjectWorkspaceAccess,
	email: string(),
	name: string(),
	user_id: string()
});
object({
	members: array(zProjectMember),
	workspace_access: array(zProjectWorkspaceAccessMember).optional()
});
/**
* Error response for ComfyUI prompt execution.
*/
var zPromptErrorResponse = record(string(), unknown());
object({ exec_info: object({ queue_remaining: int().optional() }).optional() });
/**
* One validation error as ComfyUI reports it, with tracebacks and every other field removed. type, message and details are each present only when ComfyUI sent them as strings.
*/
var zPromptOutputsSkippedValidationError = object({
	details: string().optional(),
	extra_info: object({
		input_name: union([
			string(),
			number(),
			boolean()
		]).optional(),
		received_type: union([
			string(),
			number(),
			boolean()
		]).optional(),
		received_value: union([
			string(),
			number(),
			boolean()
		]).optional()
	}).optional(),
	message: string().optional(),
	type: string().optional()
});
/**
* One rejected node in a prompt_outputs_skipped event.
*/
var zPromptOutputsSkippedNodeError = object({
	class_type: string(),
	dependent_outputs: array(string()),
	errors: array(union([string(), zPromptOutputsSkippedValidationError]))
});
/**
* Detailed execution error information from ComfyUI
*/
var zExecutionError = object({
	catalog_id: string().optional(),
	current_inputs: record(string(), unknown()),
	current_outputs: record(string(), unknown()),
	exception_message: string(),
	exception_type: string(),
	node_errors: record(string(), zPromptOutputsSkippedNodeError).optional(),
	node_id: string(),
	node_type: string(),
	traceback: array(string())
});
object({
	budget_hold: zJobBudgetHold.optional(),
	create_time: bigint().min(BigInt("-9223372036854775808"), { error: "Invalid value: Expected int64 to be >= -9223372036854775808" }).max(BigInt("9223372036854775807"), { error: "Invalid value: Expected int64 to be <= 9223372036854775807" }),
	deployment: zJobDeployment.optional(),
	execution_end_time: bigint().min(BigInt("-9223372036854775808"), { error: "Invalid value: Expected int64 to be >= -9223372036854775808" }).max(BigInt("9223372036854775807"), { error: "Invalid value: Expected int64 to be <= 9223372036854775807" }).optional(),
	execution_error: zExecutionError.optional(),
	execution_meta: record(string(), zJobExecutionMetaEntry).optional(),
	execution_start_time: bigint().min(BigInt("-9223372036854775808"), { error: "Invalid value: Expected int64 to be >= -9223372036854775808" }).max(BigInt("9223372036854775807"), { error: "Invalid value: Expected int64 to be <= 9223372036854775807" }).optional(),
	execution_status: record(string(), unknown()).optional(),
	executor: _enum(["cloud_inference", "platform_gateway"]).optional(),
	id: uuid(),
	outputs: record(string(), unknown()).optional(),
	outputs_count: int().optional(),
	preview_output: record(string(), unknown()).optional(),
	previewable_outputs_count: int().optional(),
	project_id: string().optional(),
	queue_position: int().gte(1).nullish(),
	queue_reason: _enum(["concurrency_limit", "capacity"]).optional(),
	status: _enum([
		"pending",
		"in_progress",
		"completed",
		"failed",
		"cancelled",
		"held_budget"
	]),
	update_time: bigint().min(BigInt("-9223372036854775808"), { error: "Invalid value: Expected int64 to be >= -9223372036854775808" }).max(BigInt("9223372036854775807"), { error: "Invalid value: Expected int64 to be <= 9223372036854775807" }),
	user_id: string().optional(),
	workflow: record(string(), unknown()).optional(),
	workflow_id: string().optional(),
	workflow_version_id: string().optional(),
	workspace_id: string().optional()
});
/**
* Lightweight job data for list views (workflow and full outputs excluded)
*/
var zJobEntry = object({
	budget_hold: zJobBudgetHold.optional(),
	create_time: bigint().min(BigInt("-9223372036854775808"), { error: "Invalid value: Expected int64 to be >= -9223372036854775808" }).max(BigInt("9223372036854775807"), { error: "Invalid value: Expected int64 to be <= 9223372036854775807" }),
	deployment: zJobDeployment.optional(),
	execution_end_time: bigint().min(BigInt("-9223372036854775808"), { error: "Invalid value: Expected int64 to be >= -9223372036854775808" }).max(BigInt("9223372036854775807"), { error: "Invalid value: Expected int64 to be <= 9223372036854775807" }).optional(),
	execution_error: zExecutionError.optional(),
	execution_start_time: bigint().min(BigInt("-9223372036854775808"), { error: "Invalid value: Expected int64 to be >= -9223372036854775808" }).max(BigInt("9223372036854775807"), { error: "Invalid value: Expected int64 to be <= 9223372036854775807" }).optional(),
	executor: _enum(["cloud_inference", "platform_gateway"]).optional(),
	id: uuid(),
	outputs_count: int().optional(),
	preview_output: record(string(), unknown()).optional(),
	previewable_outputs_count: int().optional(),
	project_id: string().optional(),
	status: _enum([
		"pending",
		"in_progress",
		"completed",
		"failed",
		"cancelled",
		"held_budget"
	]),
	workflow_id: string().optional()
});
object({
	jobs: array(zJobEntry),
	pagination: zPaginationInfo
});
/**
* The `data` of a prompt_outputs_skipped WebSocket event. Sent when ComfyUI accepts a Cloud job's prompt but rejects some nodes: ComfyUI skips the outputs that depend on them and runs the rest, and the job keeps running. The inference server sends it to the user's channel (services/inference/server/services/joborchestrator/prompt_validation.go). Every string taken from ComfyUI has its lists of allowed values or file names replaced ("is not a valid value", "[list omitted]") and is capped at 512 characters.
*/
var zPromptOutputsSkippedData = object({
	node_errors: record(string(), zPromptOutputsSkippedNodeError),
	prompt_id: string()
});
object({
	data: zPromptOutputsSkippedData,
	type: _enum(["prompt_outputs_skipped"])
});
object({
	extra_data: record(string(), unknown()).optional(),
	front: boolean().optional(),
	number: number().optional(),
	partial_execution_targets: array(string()).optional(),
	prompt: record(string(), unknown()),
	workflow_id: string().optional(),
	workflow_version_id: string().optional()
});
object({
	node_errors: record(string(), unknown()).optional(),
	number: number().optional(),
	prompt_id: uuid().optional()
});
object({ providers: array(zCatalogProvider) });
/**
* One provider's policy state.
*/
var zProviderPolicyEntry = object({
	enabled: boolean(),
	provider_id: string()
});
object({
	enforcement_enabled: boolean(),
	providers: array(zProviderPolicyEntry)
});
var zPublicModel = object({
	file_path: string().optional(),
	id: uuid(),
	name: string(),
	size: bigint().min(BigInt("-9223372036854775808"), { error: "Invalid value: Expected int64 to be >= -9223372036854775808" }).max(BigInt("9223372036854775807"), { error: "Invalid value: Expected int64 to be <= 9223372036854775807" }).optional(),
	source_url: string().optional(),
	tags: array(string())
});
object({ models: array(zPublicModel) });
object({
	asset_ids: array(string()),
	custom_nodes: array(string()).optional(),
	description: string().optional(),
	metadata: record(string(), unknown()).optional(),
	models: array(string()).optional(),
	name: string(),
	sample_image_tokens_or_urls: array(string()).optional(),
	tags: array(string()).optional(),
	thumbnail_comparison_token_or_url: string().optional(),
	thumbnail_token_or_url: string().optional(),
	thumbnail_type: _enum([
		"image",
		"video",
		"image_comparison"
	]).optional(),
	tutorial_url: string().optional(),
	username: string(),
	workflow_filename: string()
});
object({ asset_ids: array(string()) });
object({
	assets: array(zAssetInfo),
	listed: boolean(),
	name: string(),
	publish_time: datetime().nullish(),
	share_id: string(),
	workflow_id: string(),
	workflow_json: record(string(), unknown())
});
/**
* Queue information with pending and running jobs
*/
var zQueueInfo = object({
	queue_pending: array(tuple([
		unknown(),
		unknown(),
		unknown(),
		unknown(),
		unknown()
	])).optional(),
	queue_running: array(tuple([
		unknown(),
		unknown(),
		unknown(),
		unknown(),
		unknown()
	])).optional()
});
object({
	clear: boolean().optional(),
	delete: array(string()).optional()
});
object({
	cleared: boolean().optional(),
	deleted: array(string()).optional()
});
object({ error: string() });
/**
* One declared pack that failed to import on the Release's build, as comfy-builder names it.
*/
var zReleaseUnsupportedPack = object({
	cause: string(),
	folder: string(),
	registry_id: string(),
	repository: string()
});
/**
* The declared packs that failed to import on the build of the editor's Release, in the order the build declared them, and which Release that is.
*/
var zReleaseUnsupportedPacks = object({
	packs: array(zReleaseUnsupportedPack),
	release_id: string().nullable()
});
/**
* The newest open renewal invoice of the workspace's Stripe subscription (active, or canceled but not yet ended). Returned only to workspace owners on the stripe billing rail while billing_status is payment_failed or paused, and not while a payment for it is processing. hosted_invoice_url is a bearer payment link.
*/
var zRenewalInvoice = object({
	amount_due: bigint().min(BigInt("-9223372036854775808"), { error: "Invalid value: Expected int64 to be >= -9223372036854775808" }).max(BigInt("9223372036854775807"), { error: "Invalid value: Expected int64 to be <= 9223372036854775807" }),
	currency: string(),
	hosted_invoice_url: string(),
	next_payment_attempt: datetime().optional()
});
object({ idempotency_key: string().optional() });
/**
* Response after accepting a resubscribe request.
*/
var zResubscribeResponse = object({
	billing_op_id: string(),
	message: string().optional(),
	status: _enum(["active", "pending"])
});
object({ session_id: uuid() });
var zRetentionAcceptance = object({
	billing_op_id: string(),
	status: _enum(["pending", "succeeded"])
});
object({
	event: _enum(["flow_opened", "offer_shown"]),
	session_id: uuid()
});
var zRetentionFlowSubscription = object({
	currency: string(),
	period_end: int().lte(9007199254740991),
	quantity: int().lte(9007199254740991),
	unit_amount: int().lte(9007199254740991)
});
/**
* Present only when the session's arm is an offer. Terms come from the server catalog.
*/
var zRetentionOffer = object({
	duration_in_months: int().lte(9007199254740991),
	id: string(),
	percent_off: int().lte(9007199254740991)
});
var zRetentionFlowResponse = object({
	experiment_variant: string().optional(),
	expires_at: int().lte(9007199254740991),
	offer: zRetentionOffer.optional(),
	session_id: uuid(),
	subscription: zRetentionFlowSubscription
});
object({ idempotency_key: string().optional() });
object({
	billing_op_id: string(),
	status: _enum(["reverted", "pending"])
});
/**
* Response after signing out of all devices
*/
var zRevokeAllSessionsResponse = object({ revoked: int() });
var zSsoDiscoverResponse = object({
	organization_name: string().optional(),
	required: boolean().optional(),
	sso: boolean()
});
var zSavedPaymentMethod = object({
	bank_name: string().optional(),
	brand: string().optional(),
	created_at: datetime().optional(),
	email: string().optional(),
	exp_month: int().gte(1).lte(12).optional(),
	exp_year: int().gte(1e3).lte(9999).optional(),
	expired: boolean().optional(),
	expiring_soon: boolean().optional(),
	id: string().regex(/^pm_/),
	is_default: boolean(),
	last4: string().regex(/^[0-9]{4}$/).optional(),
	type: string()
});
/**
* A provider the user may configure a secret for, with its display label and credential-entry options.
*/
var zSecretProvider = object({
	credential_options: array(zCredentialOption).optional(),
	id: string(),
	label: string().optional()
});
object({ data: array(zSecretProvider) });
/**
* User secret metadata (the secret value itself is never returned after creation).
*/
var zSecretResponse = object({
	created_at: datetime(),
	credential_type: _enum(["api_key", "gcp_service_account"]).optional(),
	id: uuid(),
	last_used_at: datetime().optional(),
	name: string(),
	provider: string().optional(),
	updated_at: datetime()
});
object({ data: array(zSecretResponse) });
union([
	zDocSubscribedFrame,
	zDocUpdateFrame,
	zDocResetFrame,
	zDocOpsResultFrame
]);
object({ role: zProjectRole });
/**
* The exhausted budget. Workspace Owners also receive its ID, scope ID, mode, and amounts.
*/
var zSpendBudgetDetail = object({
	id: string().optional(),
	limit_credits: bigint().min(BigInt("-9223372036854775808"), { error: "Invalid value: Expected int64 to be >= -9223372036854775808" }).max(BigInt("9223372036854775807"), { error: "Invalid value: Expected int64 to be <= 9223372036854775807" }).optional(),
	limit_micro_usd: bigint().min(BigInt("-9223372036854775808"), { error: "Invalid value: Expected int64 to be >= -9223372036854775808" }).max(BigInt("9223372036854775807"), { error: "Invalid value: Expected int64 to be <= 9223372036854775807" }).optional(),
	mode: string().optional(),
	resets_at: datetime(),
	scope_id: string().optional(),
	scope_kind: string(),
	set_by: string(),
	spent_credits: bigint().min(BigInt("-9223372036854775808"), { error: "Invalid value: Expected int64 to be >= -9223372036854775808" }).max(BigInt("9223372036854775807"), { error: "Invalid value: Expected int64 to be <= 9223372036854775807" }).optional(),
	spent_micro_usd: bigint().min(BigInt("-9223372036854775808"), { error: "Invalid value: Expected int64 to be >= -9223372036854775808" }).max(BigInt("9223372036854775807"), { error: "Invalid value: Expected int64 to be <= 9223372036854775807" }).optional()
});
/**
* Returned when a request to run the agent is declined before the turn starts, because of a billing or account condition on the workspace. The `error` object carries a `message` you can show the user, a `type` that matches the HTTP status, and a more specific `reason` you can branch on to offer the right next step.
*/
var zAgentAdmissionError = object({
	blocking_budgets: array(zSpendBudgetDetail).optional(),
	budget: zSpendBudgetDetail.optional(),
	denied_reason: string().optional(),
	error: object({
		message: string(),
		reason: _enum([
			"budget_exceeded",
			"no_funds",
			"manual_block",
			"funds_unavailable"
		]),
		type: _enum(["PAYMENT_REQUIRED", "SERVICE_UNAVAILABLE"])
	}),
	error_type: string().optional()
});
object({
	blocking_budgets: array(zSpendBudgetDetail).optional(),
	budget: zSpendBudgetDetail.optional(),
	denied_reason: string().optional(),
	error: unknown().optional(),
	error_type: string().optional()
});
/**
* The deployment a start was asked for, and its status after the ask.
*/
var zStartWorkspaceDeploymentResult = object({
	deployment_id: string(),
	status: string()
});
/**
* A stored setting: one GlobalSettingValue member plus when it last changed. Discriminated on `key` like GlobalSettingValue, so narrowing a read yields the same single value schema a write is typed by.
*/
var zGlobalSetting = zAgentConsentSettingValue.and(zGlobalSettingUpdatedAt);
/**
* Request body for subscribing a workspace to a billing plan.
*/
var zSubscribeRequest = object({
	billing_cycle: _enum(["monthly", "yearly"]).optional(),
	cancel_url: string().optional(),
	checkout_attempt_id: string().optional(),
	confirm_reactivation: boolean().optional(),
	confirmation_token: string().optional(),
	idempotency_key: string().optional(),
	plan_slug: string(),
	promotion_code: string().optional(),
	proration_at: datetime().optional(),
	quote_id: string().optional(),
	quote_version: int().optional(),
	return_url: string().optional(),
	saved_payment_method_id: string().regex(/^pm_/).optional(),
	team_credit_stop_id: string().optional()
});
/**
* Response after successfully subscribing to a billing plan.
*/
var zSubscribeResponse = object({
	billing_op_id: string(),
	effective_at: datetime().optional(),
	payment_method_url: string().optional(),
	status: _enum([
		"subscribed",
		"needs_payment_method",
		"pending_payment"
	])
});
var zSubscriptionDiscount = object({
	amount_off_cents: bigint().min(BigInt("-9223372036854775808"), { error: "Invalid value: Expected int64 to be >= -9223372036854775808" }).max(BigInt("9223372036854775807"), { error: "Invalid value: Expected int64 to be <= 9223372036854775807" }).optional(),
	code: string(),
	duration: _enum([
		"once",
		"repeating",
		"forever"
	]).optional(),
	duration_in_months: bigint().min(BigInt("-9223372036854775808"), { error: "Invalid value: Expected int64 to be >= -9223372036854775808" }).max(BigInt("9223372036854775807"), { error: "Invalid value: Expected int64 to be <= 9223372036854775807" }).optional(),
	kind: _enum(["plan", "promotion"]),
	name: string().optional(),
	term: _enum([
		"this_payment",
		"first_month",
		"first_year",
		"months",
		"ongoing"
	]).optional()
});
/**
* One deduction from today's charge. discount is the promotion in the
* quote's discount shape (kind promotion, without amount_off_cents; the
* amount is amount_cents), present exactly for promo_code and
* subscription_discount. Its duration_in_months is set only for
* promo_code: a carried promotion's remaining term is not the coupon's.
*
*/
var zBillingOpChargeReason = object({
	amount_cents: bigint().min(BigInt("-9223372036854775808"), { error: "Invalid value: Expected int64 to be >= -9223372036854775808" }).max(BigInt("9223372036854775807"), { error: "Invalid value: Expected int64 to be <= 9223372036854775807" }),
	discount: zSubscriptionDiscount.optional(),
	kind: _enum([
		"promo_code",
		"subscription_discount",
		"account_balance"
	])
});
/**
* Display only. Why a succeeded subscription operation charged other
* than its plan rate, read from the operation's paid Stripe invoice.
* Present only when that invoice collected more than zero and a
* promotion, the account balance or proration moved the charge off the
* plan rate; absent means no rows. Plan coupons (the annual or team
* commitment rate) are part of the rate and are never a reason. Never
* present for top-ups. Returned only to workspace billing managers,
* like amount_charged_cents.
*
*/
var zBillingOpChargeBreakdown = object({
	amount_charged_cents: bigint().min(BigInt("-9223372036854775808"), { error: "Invalid value: Expected int64 to be >= -9223372036854775808" }).max(BigInt("9223372036854775807"), { error: "Invalid value: Expected int64 to be <= 9223372036854775807" }),
	currency: string(),
	prorated: boolean(),
	reasons: array(zBillingOpChargeReason)
});
/**
* Billing period (uppercase to match comfy-api)
*/
var zSubscriptionDuration = _enum(["MONTHLY", "ANNUAL"]);
/**
* Configured credit allowance of the current plan, not remaining balance, an invoice or proof of live provider grants. Amount includes credits and period; none is a proven configured zero. Native-empty or incoherent Enterprise configuration remains unknown, never none. Missing data and unresolved, unsupported, ended or activating plans remain unknown. Unknown or missing means unavailable; clients must not render zero. Does not change eligibility.
*/
var zPeriodCreditGrant = object({
	credits: bigint().gte(BigInt(1)).max(BigInt("9223372036854775807"), { error: "Invalid value: Expected int64 to be <= 9223372036854775807" }).optional(),
	period: zSubscriptionDuration.optional(),
	state: _enum([
		"amount",
		"none",
		"unknown"
	])
});
/**
* Owner-only customer-action recovery for the exact pending initial
* subscription blocking plan changes. This does not enable another plan
* purchase. Fetch GET /api/billing/ops/{billing_op_id} to resolve the
* existing authorized payment action. No payment URL or secret is included.
* Omitted when no safe action is known, including unavailable reads;
* omission must not be treated as payment success or completed recovery.
*
*/
var zSubscriptionPaymentRecovery = object({
	billing_op_id: string(),
	reason: _enum(["payment_required"])
});
/**
* Server-owned subscription presentation state. A future scheduled plan change remains active, with its target in scheduled_change. Paused means a recoverable renewal collection failure; past_due requires direct subscription payment evidence, never an unattributed workspace or top-up failure. Activating means the initial subscription is awaiting payment. This is not an authorization or workflow admission decision; use capabilities.
*/
var zSubscriptionState = _enum([
	"never_subscribed",
	"active",
	"cancel_scheduled",
	"past_due",
	"paused",
	"activating",
	"ended"
]);
/**
* Subscription tier (uppercase to match comfy-api)
*/
var zSubscriptionTier = _enum([
	"FREE",
	"STANDARD",
	"CREATOR",
	"PRO",
	"FOUNDERS_EDITION",
	"TEAM",
	"ENTERPRISE"
]);
/**
* Display only. The plan the operation targets; for a scheduled change,
* the plan it switches to at period end. Present for plan changes,
* initial subscriptions and resubscribes in every status (pending,
* failed and succeeded alike), so a recovered pending operation can be
* labelled with its own plan. Absent when the target plan could not be
* resolved. Visible to any workspace member who can read the operation.
* tier and the price fields are absent when the server cannot describe
* the plan, as for the retired seat-based Team plans, whose rows carry a
* personal tier and whose price depends on the workspace's seats.
*
*/
var zBillingOpReceiptPlan = object({
	currency: string().optional(),
	duration: zSubscriptionDuration,
	monthly_price_cents: bigint().min(BigInt("-9223372036854775808"), { error: "Invalid value: Expected int64 to be >= -9223372036854775808" }).max(BigInt("9223372036854775807"), { error: "Invalid value: Expected int64 to be <= 9223372036854775807" }).optional(),
	price_cents: bigint().min(BigInt("-9223372036854775808"), { error: "Invalid value: Expected int64 to be >= -9223372036854775808" }).max(BigInt("9223372036854775807"), { error: "Invalid value: Expected int64 to be <= 9223372036854775807" }).optional(),
	slug: string(),
	team_credit_stop_id: string().optional(),
	tier: zSubscriptionTier.optional()
});
/**
* Billing plan details including pricing, limits, and features.
*/
var zPlan = object({
	action: zPlanAction,
	availability: zPlanAvailability,
	credits: bigint().min(BigInt("-9223372036854775808"), { error: "Invalid value: Expected int64 to be >= -9223372036854775808" }).max(BigInt("9223372036854775807"), { error: "Invalid value: Expected int64 to be <= 9223372036854775807" }).optional(),
	credits_cents: bigint().min(BigInt("-9223372036854775808"), { error: "Invalid value: Expected int64 to be >= -9223372036854775808" }).max(BigInt("9223372036854775807"), { error: "Invalid value: Expected int64 to be <= 9223372036854775807" }),
	denied_reason: zPlanActionDeniedReason.optional(),
	denied_reason_params: zPlanActionDeniedReasonParams.optional(),
	discount_percent: number().optional(),
	duration: zSubscriptionDuration,
	feature_items: array(zPlanFeatureItem).optional(),
	features: array(string()).optional(),
	list_price_cents: bigint().min(BigInt("-9223372036854775808"), { error: "Invalid value: Expected int64 to be >= -9223372036854775808" }).max(BigInt("9223372036854775807"), { error: "Invalid value: Expected int64 to be <= 9223372036854775807" }).optional(),
	max_seats: bigint().min(BigInt("-9223372036854775808"), { error: "Invalid value: Expected int64 to be >= -9223372036854775808" }).max(BigInt("9223372036854775807"), { error: "Invalid value: Expected int64 to be <= 9223372036854775807" }),
	popular: boolean().optional(),
	price_cents: bigint().min(BigInt("-9223372036854775808"), { error: "Invalid value: Expected int64 to be >= -9223372036854775808" }).max(BigInt("9223372036854775807"), { error: "Invalid value: Expected int64 to be <= 9223372036854775807" }),
	project_change: zPlanProjectChange.optional(),
	seat_summary: zPlanSeatSummary,
	slug: string(),
	tier: zSubscriptionTier
});
/**
* Plan information for preview display
*/
var zPreviewPlanInfo = object({
	credits_cents: bigint().min(BigInt("-9223372036854775808"), { error: "Invalid value: Expected int64 to be >= -9223372036854775808" }).max(BigInt("9223372036854775807"), { error: "Invalid value: Expected int64 to be <= 9223372036854775807" }),
	duration: zSubscriptionDuration,
	list_price_cents: bigint().min(BigInt("-9223372036854775808"), { error: "Invalid value: Expected int64 to be >= -9223372036854775808" }).max(BigInt("9223372036854775807"), { error: "Invalid value: Expected int64 to be <= 9223372036854775807" }).optional(),
	monthly_list_price_cents: bigint().min(BigInt("-9223372036854775808"), { error: "Invalid value: Expected int64 to be >= -9223372036854775808" }).max(BigInt("9223372036854775807"), { error: "Invalid value: Expected int64 to be <= 9223372036854775807" }).optional(),
	monthly_price_cents: bigint().min(BigInt("-9223372036854775808"), { error: "Invalid value: Expected int64 to be >= -9223372036854775808" }).max(BigInt("9223372036854775807"), { error: "Invalid value: Expected int64 to be <= 9223372036854775807" }).optional(),
	period_end: datetime().optional(),
	period_start: datetime().optional(),
	price_cents: bigint().min(BigInt("-9223372036854775808"), { error: "Invalid value: Expected int64 to be >= -9223372036854775808" }).max(BigInt("9223372036854775807"), { error: "Invalid value: Expected int64 to be <= 9223372036854775807" }),
	seat_summary: zPlanSeatSummary,
	slug: string(),
	tier: zSubscriptionTier
});
/**
* Itemized cost preview for a pending subscription change.
*/
var zPreviewSubscribeResponse = object({
	allowed: boolean(),
	amount_due_cents: bigint().min(BigInt("-9223372036854775808"), { error: "Invalid value: Expected int64 to be >= -9223372036854775808" }).max(BigInt("9223372036854775807"), { error: "Invalid value: Expected int64 to be <= 9223372036854775807" }).optional(),
	balance_applied_cents: bigint().min(BigInt("-9223372036854775808"), { error: "Invalid value: Expected int64 to be >= -9223372036854775808" }).max(BigInt("9223372036854775807"), { error: "Invalid value: Expected int64 to be <= 9223372036854775807" }).optional(),
	cancel_at: datetime().optional(),
	cost_next_period_cents: bigint().min(BigInt("-9223372036854775808"), { error: "Invalid value: Expected int64 to be >= -9223372036854775808" }).max(BigInt("9223372036854775807"), { error: "Invalid value: Expected int64 to be <= 9223372036854775807" }),
	cost_today_cents: bigint().min(BigInt("-9223372036854775808"), { error: "Invalid value: Expected int64 to be >= -9223372036854775808" }).max(BigInt("9223372036854775807"), { error: "Invalid value: Expected int64 to be <= 9223372036854775807" }),
	credits_next_period: bigint().min(BigInt("-9223372036854775808"), { error: "Invalid value: Expected int64 to be >= -9223372036854775808" }).max(BigInt("9223372036854775807"), { error: "Invalid value: Expected int64 to be <= 9223372036854775807" }).optional(),
	credits_next_period_cents: bigint().min(BigInt("-9223372036854775808"), { error: "Invalid value: Expected int64 to be >= -9223372036854775808" }).max(BigInt("9223372036854775807"), { error: "Invalid value: Expected int64 to be <= 9223372036854775807" }),
	credits_today: bigint().min(BigInt("-9223372036854775808"), { error: "Invalid value: Expected int64 to be >= -9223372036854775808" }).max(BigInt("9223372036854775807"), { error: "Invalid value: Expected int64 to be <= 9223372036854775807" }).optional(),
	credits_today_cents: bigint().min(BigInt("-9223372036854775808"), { error: "Invalid value: Expected int64 to be >= -9223372036854775808" }).max(BigInt("9223372036854775807"), { error: "Invalid value: Expected int64 to be <= 9223372036854775807" }),
	currency: string().optional(),
	current_plan: zPreviewPlanInfo.optional(),
	discounts: array(zSubscriptionDiscount).optional(),
	effective_at: datetime(),
	is_immediate: boolean(),
	new_plan: zPreviewPlanInfo,
	payment_method_configuration_id: string().optional(),
	project_change: zPlanProjectChange.optional(),
	promotion_code: string().optional(),
	proration_at: datetime().optional(),
	proration_remaining_cents: bigint().min(BigInt("-9223372036854775808"), { error: "Invalid value: Expected int64 to be >= -9223372036854775808" }).max(BigInt("9223372036854775807"), { error: "Invalid value: Expected int64 to be <= 9223372036854775807" }).optional(),
	proration_unused_cents: bigint().min(BigInt("-9223372036854775808"), { error: "Invalid value: Expected int64 to be >= -9223372036854775808" }).max(BigInt("9223372036854775807"), { error: "Invalid value: Expected int64 to be <= 9223372036854775807" }).optional(),
	quote_id: string().optional(),
	quote_version: int().optional(),
	reason: string().optional(),
	renewal_amount_cents: bigint().min(BigInt("-9223372036854775808"), { error: "Invalid value: Expected int64 to be >= -9223372036854775808" }).max(BigInt("9223372036854775807"), { error: "Invalid value: Expected int64 to be <= 9223372036854775807" }).optional(),
	renewal_at: datetime().optional(),
	requires_reactivation_charge_confirmation: boolean().optional(),
	requires_reactivation_confirmation: boolean().optional(),
	subtotal_cents: bigint().min(BigInt("-9223372036854775808"), { error: "Invalid value: Expected int64 to be >= -9223372036854775808" }).max(BigInt("9223372036854775807"), { error: "Invalid value: Expected int64 to be <= 9223372036854775807" }).optional(),
	transition_type: _enum([
		"new_subscription",
		"upgrade",
		"downgrade",
		"duration_change"
	])
});
object({
	devices: array(object({
		name: string(),
		type: string(),
		vram_free: number().optional(),
		vram_total: number().optional()
	})),
	system: object({
		argv: array(string()),
		cloud_version: string().optional(),
		comfyui_frontend_version: string().optional(),
		comfyui_version: string(),
		deploy_environment: string().optional(),
		embedded_python: boolean(),
		os: string(),
		python_version: string(),
		pytorch_version: string(),
		ram_free: number(),
		ram_total: number(),
		workflow_templates_version: string().optional()
	})
});
/**
* Metadata for a single tag that can be applied to assets.
*/
var zTagInfo = object({
	count: int(),
	name: string()
});
object({
	has_more: boolean(),
	tags: array(zTagInfo),
	total: int()
});
object({
	added: array(string()).optional(),
	already_present: array(string()).optional(),
	not_present: array(string()).optional(),
	removed: array(string()).optional(),
	total_tags: array(string())
});
/**
* Task data for list views
*/
var zTaskEntry = object({
	completed_at: datetime().optional(),
	create_time: datetime(),
	id: uuid(),
	started_at: datetime().optional(),
	status: _enum([
		"created",
		"running",
		"completed",
		"failed",
		"cancelled"
	]),
	task_name: string()
});
/**
* Full task details including payload and result
*/
var zTaskResponse = object({
	completed_at: datetime().optional(),
	create_time: datetime(),
	error_message: string().optional(),
	id: uuid(),
	idempotency_key: string(),
	payload: record(string(), unknown()),
	result: record(string(), unknown()).optional(),
	started_at: datetime().optional(),
	status: _enum([
		"created",
		"running",
		"completed",
		"failed",
		"cancelled"
	]),
	task_name: string(),
	update_time: datetime()
});
object({
	pagination: zPaginationInfo,
	tasks: array(zTaskEntry)
});
/**
* Pre/post-discount price for a team credit stop, in cents.
*/
var zTeamCreditStopPrice = object({
	action: zPlanAction,
	denied_reason: zPlanActionDeniedReason.optional(),
	denied_reason_params: zPlanActionDeniedReasonParams.optional(),
	list_price_cents: bigint().min(BigInt("-9223372036854775808"), { error: "Invalid value: Expected int64 to be >= -9223372036854775808" }).max(BigInt("9223372036854775807"), { error: "Invalid value: Expected int64 to be <= 9223372036854775807" }),
	period_charge_cents: bigint().min(BigInt("-9223372036854775808"), { error: "Invalid value: Expected int64 to be >= -9223372036854775808" }).max(BigInt("9223372036854775807"), { error: "Invalid value: Expected int64 to be <= 9223372036854775807" }),
	price_cents: bigint().min(BigInt("-9223372036854775808"), { error: "Invalid value: Expected int64 to be >= -9223372036854775808" }).max(BigInt("9223372036854775807"), { error: "Invalid value: Expected int64 to be <= 9223372036854775807" }),
	project_change: zPlanProjectChange.optional()
});
/**
* A selectable preset on the team pricing slider. Echoed on subscribe via
* team_credit_stop_id; the backend owns the resolved amounts. credits is a
* RAW monthly credit count (not cents). Save% is derived by the FE as
* (list_price_cents - price_cents) / list_price_cents.
*
*/
var zTeamCreditStop = object({
	credits: bigint().min(BigInt("-9223372036854775808"), { error: "Invalid value: Expected int64 to be >= -9223372036854775808" }).max(BigInt("9223372036854775807"), { error: "Invalid value: Expected int64 to be <= 9223372036854775807" }),
	id: string(),
	monthly: zTeamCreditStopPrice,
	yearly: zTeamCreditStopPrice
});
/**
* The team credit stop a workspace is currently subscribed to: the
* per-workspace slider choice recorded at subscribe time
* (workspace_subscriptions.team_credit_stop_id). Amounts are owned by the
* catalog, not the subscription row. Returned on GET /api/billing/status
* for per-credit Team plans (BE-1254).
*
*/
var zTeamCreditStopSummary = object({
	credits_monthly: bigint().min(BigInt("-9223372036854775808"), { error: "Invalid value: Expected int64 to be >= -9223372036854775808" }).max(BigInt("9223372036854775807"), { error: "Invalid value: Expected int64 to be <= 9223372036854775807" }),
	id: string(),
	stop_usd: bigint().min(BigInt("-9223372036854775808"), { error: "Invalid value: Expected int64 to be >= -9223372036854775808" }).max(BigInt("9223372036854775807"), { error: "Invalid value: Expected int64 to be <= 9223372036854775807" })
});
/**
* A plan change persisted to take effect at a future billing boundary.
*/
var zScheduledPlanChange = object({
	effective_at: datetime(),
	plan_slug: string(),
	team_credit_stop: zTeamCreditStopSummary.nullable()
});
/**
* Current billing and subscription status for a workspace.
*/
var zBillingStatusResponse = object({
	action_url: string().optional(),
	billing_rail: _enum(["stripe"]).optional(),
	billing_status: zBillingStatus.optional(),
	cancel_at: datetime().optional(),
	current_period_start: datetime().optional(),
	ended_at: datetime().nullable(),
	ended_at_unavailable_reason: _enum(["not_recorded"]).optional(),
	has_funds: boolean(),
	is_active: boolean(),
	latest_subscription_op_id: string().optional(),
	max_seats: int(),
	next_charge: zNextCharge.nullable(),
	next_credit_refill_at: datetime().optional(),
	occupied_seats: int(),
	payment_intent_client_secret: string().optional(),
	pending_billing_op_id: string().optional(),
	pending_billing_op_type: _enum(["subscription", "topup"]).optional(),
	period_credit_grant: zPeriodCreditGrant.optional(),
	plan_slug: string().optional(),
	previous_plan: zPreviousPlan.optional(),
	renewal_date: datetime().optional(),
	renewal_invoice: zRenewalInvoice.optional(),
	scheduled_change: zScheduledPlanChange.nullable(),
	scoped_effective_has_funds: record(string(), boolean()).optional(),
	scoped_has_funds: record(string(), boolean()).optional(),
	subscription_duration: zSubscriptionDuration.optional(),
	subscription_payment_recovery: zSubscriptionPaymentRecovery.optional(),
	subscription_state: zSubscriptionState.optional(),
	subscription_status: _enum([
		"active",
		"ended",
		"canceled"
	]).optional(),
	subscription_tier: zSubscriptionTier.optional(),
	team_credit_stop: zTeamCreditStopSummary.nullable(),
	usage_period_end: datetime().optional(),
	usage_period_start: datetime().optional()
});
/**
* Credit-stop ladder for the pricing slider (BE-1254). Returned by GET /api/billing/plans for every workspace regardless of the caller's token or workspace type (the personal/team distinction was removed); omitted only when the catalog defines no stops.
*/
var zTeamCreditStops = object({
	default_stop_index: int(),
	stops: array(zTeamCreditStop)
});
/**
* List of available billing plans for subscription.
*/
var zBillingPlansResponse = object({
	cancel_project_change: zPlanProjectChange.optional(),
	current_plan_slug: string().optional(),
	plans: array(zPlan),
	subscription_payment_recovery: zSubscriptionPaymentRecovery.optional(),
	team_credit_stops: zTeamCreditStops.optional()
});
/**
* One persisted tool call attached to an assistant message's content.tool_calls (services/agent/internal/persist.ToolCallSummary), so a chat reload can render the tool-call history a turn produced. Display data only — raw arguments/results are never projected here. The optional produced_asset field is a strict exception containing only the server-recorded id/hash from a successful asset-producing media call. Only terminal rows (status ok/error) are ever surfaced; a row a dead turn left in pending/running has no wire-status mapping and is dropped rather than shown as a perpetual-progress chip.
* This object is projected at read time by services/agent/internal/persist.ToolCallsForThread from agent_tool_calls; it is never stored in agent_messages.content, so there is no legacy persisted shape. Because of that projection the contract holds for every row ever served: tool_call_id is always present (it falls back to id for rows written before the column existed), status is always one of the enum values (the audit-table word "ok" is translated by ToolCallWireStatus), and duration_ms is always an integer when present. Clients (the frontend's zPersistedToolCallSummary) must not relax these fields to parse "historical" rows — a row that fails this schema is a server bug (BE-20134).
*/
var zToolCallSummary = object({
	duration_ms: int().optional(),
	error_code: string().optional(),
	finished_at: datetime().optional(),
	id: string(),
	job_id: string().optional(),
	produced_asset: object({
		hash: string(),
		id: string()
	}).optional(),
	started_at: datetime().optional(),
	status: _enum(["success", "error"]),
	tool_call_id: string(),
	tool_name: string()
});
/**
* A persisted message in an agent thread.
*/
var zAgentMessage = object({
	content: object({
		attachment_refs: array(object({
			display_name: string().optional(),
			id: string().optional(),
			kind: string().optional(),
			name: string().optional()
		})).optional(),
		thinking: array(zAgentThinkingEntry).optional(),
		tool_calls: array(zToolCallSummary).optional()
	}).optional(),
	id: string(),
	pending_ask: zAgentPendingAsk.optional(),
	role: _enum([
		"user",
		"assistant",
		"tool",
		"system"
	]),
	seq: int(),
	status: _enum([
		"streaming",
		"complete",
		"error",
		"interrupted"
	]),
	thread_id: string(),
	turn_id: string(),
	workflow_id: string().optional()
});
/**
* Requested credit purchase from this operation's validated stored interactive top-up intent. Visible only to callers authorized for payment details. Not the amount charged or proof of payment. Omitted for historical, non-interactive, invalid or non-top-up operations.
*
*/
var zTopUpPurchaseAmount = object({
	amount_cents: bigint().gte(BigInt(1)).max(BigInt("9223372036854775807"), { error: "Invalid value: Expected int64 to be <= 9223372036854775807" }),
	currency: _enum(["usd"])
});
/**
* Status of an asynchronous billing operation.
*/
var zBillingOpStatusResponse = object({
	action_url: string().optional(),
	amount_charged_cents: bigint().min(BigInt("-9223372036854775808"), { error: "Invalid value: Expected int64 to be >= -9223372036854775808" }).max(BigInt("9223372036854775807"), { error: "Invalid value: Expected int64 to be <= 9223372036854775807" }).optional(),
	authentication_deadline: datetime().optional(),
	authentication_state: _enum([
		"requires_action",
		"processing",
		"failed_retryable",
		"succeeded",
		"reconciliation_needed"
	]).optional(),
	auto_top_up: zAcceptedAutoTopUpSettings.optional(),
	auto_top_up_activation: zAutoTopUpActivation.optional(),
	auto_top_up_activation_reason: zAutoTopUpActivationReason.optional(),
	cancelable: boolean().optional(),
	charge_breakdown: zBillingOpChargeBreakdown.optional(),
	checkout_state: _enum([
		"unfinished",
		"verify_payment",
		"processing",
		"payment_received",
		"failed",
		"none"
	]).optional(),
	completed_at: datetime().optional(),
	credits_added: bigint().min(BigInt("-9223372036854775808"), { error: "Invalid value: Expected int64 to be >= -9223372036854775808" }).max(BigInt("9223372036854775807"), { error: "Invalid value: Expected int64 to be <= 9223372036854775807" }).optional(),
	decline_reason: _enum([
		"card_declined",
		"insufficient_funds",
		"expired_card",
		"incorrect_cvc",
		"authentication_required",
		"authentication_failed",
		"processing_error",
		"payment_not_completed",
		"generic"
	]).optional(),
	error_message: string().optional(),
	id: string(),
	payment_intent_client_secret: string().optional(),
	phase: _enum([
		"awaiting_payment_method",
		"awaiting_invoice_payment",
		"in_progress"
	]).optional(),
	plan: zBillingOpReceiptPlan.optional(),
	recovery_action: _enum([
		"retry",
		"replace_payment_method",
		"authenticate_payment",
		"contact_support"
	]).optional(),
	retryable: boolean().optional(),
	started_at: datetime(),
	status: _enum([
		"pending",
		"succeeded",
		"failed",
		"reconciliation_needed"
	]),
	topup_purchase_amount: zTopUpPurchaseAmount.optional()
});
/**
* Turns auto top-up on after this purchase's payment succeeds; the server does it, so never follow with PUT /api/billing/auto-reload. Absent leaves auto top-up unchanged. Owner who may manage auto top-up only. Hosted checkout shows a $0.00 "Auto top-up" line and consent covering future top-ups.
* PUT /api/billing/auto-reload's enabled-save rules apply before anything is charged (400 INVALID_AUTO_TOP_UP); 400 AUTO_TOP_UP_NOT_ELIGIBLE when setup is unavailable or frozen except for a missing default card; 400 AUTO_TOP_UP_NOT_AVAILABLE when first enrollment is outside the rollout.
* Auto top-up charges the default card. With none, the paid card is saved off-session and becomes the default; an existing default is kept and a new card is not saved. On the interactive route a new card's confirmation token must use setup_future_usage off_session exactly when there is no default card.
* A replay with other settings is refused. The outcome is auto_top_up_activation on the checkout read (hosted) or GET /api/billing/ops/{id} (interactive).
*
*/
var zTopupAutoTopUpSettings = object({
	monthly_budget_cents: bigint().min(BigInt("-9223372036854775808"), { error: "Invalid value: Expected int64 to be >= -9223372036854775808" }).max(BigInt("9223372036854775807"), { error: "Invalid value: Expected int64 to be <= 9223372036854775807" }).nullish(),
	target_credits: bigint().min(BigInt("-9223372036854775808"), { error: "Invalid value: Expected int64 to be >= -9223372036854775808" }).max(BigInt("9223372036854775807"), { error: "Invalid value: Expected int64 to be <= 9223372036854775807" }),
	threshold_credits: bigint().min(BigInt("-9223372036854775808"), { error: "Invalid value: Expected int64 to be >= -9223372036854775808" }).max(BigInt("9223372036854775807"), { error: "Invalid value: Expected int64 to be <= 9223372036854775807" })
});
object({
	amount_cents: bigint().gte(BigInt(500)).max(BigInt("9223372036854775807"), { error: "Invalid value: Expected int64 to be <= 9223372036854775807" }).optional(),
	auto_top_up: zTopupAutoTopUpSettings.optional(),
	client_version: string().max(64),
	intent: _enum(["top-up", "subscription"]).optional(),
	receiver: _enum(["billing_web", "platform"]),
	surface: _enum(["local_web", "desktop"]),
	workspace_id: string().min(1)
});
/**
* Request body for creating a hosted credit top-up checkout session.
*/
var zCreateTopupCheckoutRequest = object({
	amount_cents: bigint().gte(BigInt(500)).max(BigInt("9223372036854775807"), { error: "Invalid value: Expected int64 to be <= 9223372036854775807" }),
	auto_top_up: zTopupAutoTopUpSettings.optional(),
	idempotency_key: string().optional(),
	return_url: url()
});
var zCreateTopupPurchaseRequest = object({
	amount_cents: bigint().gte(BigInt(500)).lte(BigInt(99999999)),
	auto_top_up: zTopupAutoTopUpSettings.optional()
});
/**
* Pay once with exactly one new-card confirmation token or explicitly selected attached card. Keep the exact request and key on retry; never fall back to the on-file route.
*/
var zInteractiveTopupRequest = object({
	amount_cents: bigint().gte(BigInt(500)).lte(BigInt(99999999)),
	auto_top_up: zTopupAutoTopUpSettings.optional(),
	checkout_attempt_id: string().optional(),
	confirmation_token: string().min(1).max(255).optional(),
	idempotency_key: string().min(1).max(255),
	make_default: boolean().optional().default(false),
	purchase_id: string().min(1).max(64).optional(),
	return_url: string().min(1).max(2048).optional(),
	save_payment_method: boolean().optional().default(false),
	saved_payment_method_id: string().min(1).max(255).optional()
});
var zTopupPurchase = object({
	amount_cents: bigint().min(BigInt("-9223372036854775808"), { error: "Invalid value: Expected int64 to be >= -9223372036854775808" }).max(BigInt("9223372036854775807"), { error: "Invalid value: Expected int64 to be <= 9223372036854775807" }),
	auto_top_up: zTopupAutoTopUpSettings.optional(),
	billing_op_id: string().optional(),
	billing_op_status: string().optional(),
	expires_at: datetime(),
	purchase_id: string(),
	status: _enum([
		"open",
		"processing",
		"paid",
		"reconciliation_needed",
		"superseded",
		"expired"
	])
});
/**
* What a credit top-up of the requested amount would grant.
*/
var zTopupQuoteResponse = object({
	amount_cents: bigint().min(BigInt("-9223372036854775808"), { error: "Invalid value: Expected int64 to be >= -9223372036854775808" }).max(BigInt("9223372036854775807"), { error: "Invalid value: Expected int64 to be <= 9223372036854775807" }),
	balance_after_credits: bigint().min(BigInt("-9223372036854775808"), { error: "Invalid value: Expected int64 to be >= -9223372036854775808" }).max(BigInt("9223372036854775807"), { error: "Invalid value: Expected int64 to be <= 9223372036854775807" }).optional(),
	credits: bigint().min(BigInt("-9223372036854775808"), { error: "Invalid value: Expected int64 to be >= -9223372036854775808" }).max(BigInt("9223372036854775807"), { error: "Invalid value: Expected int64 to be <= 9223372036854775807" }),
	expires_at: datetime(),
	payment_method_configuration_id: string().optional(),
	runs_paused_after: boolean().optional()
});
object({
	avatar_token: string().nullish(),
	description: string().optional(),
	display_name: string().optional(),
	website_urls: array(string()).optional()
});
object({ role: _enum(["owner", "member"]) });
object({
	description: string().max(500).optional(),
	name: string().min(1).max(80).optional(),
	shared_cloud_allowed: boolean().optional()
});
object({
	name: string().min(1).max(255).optional(),
	secret_value: string().min(1).optional()
});
object({
	default_view: _enum(["workflow", "app"]).optional(),
	description: string().optional(),
	name: string().optional()
});
object({ name: string().min(1).max(100).optional() });
object({
	expires_in: int(),
	upload_path: string()
});
/**
* Current remaining balance, mirroring /billing/balance. Every amount is CENTS of `currency`; the `*_micros` names are a misnomer kept for wire compatibility.
*/
var zUsageBalance = object({
	amount_cents: number().optional(),
	amount_micros: number().optional(),
	cloud_credit_balance_cents: number().optional(),
	cloud_credit_balance_micros: number().optional(),
	currency: string().optional(),
	prepaid_balance_cents: number().optional(),
	prepaid_balance_micros: number().optional()
});
var zUsageBreakdownRow = object({
	cost_micros: number(),
	group_key: string(),
	run_count: bigint().min(BigInt("-9223372036854775808"), { error: "Invalid value: Expected int64 to be >= -9223372036854775808" }).max(BigInt("9223372036854775807"), { error: "Invalid value: Expected int64 to be <= 9223372036854775807" }).optional(),
	share: number()
});
var zUsageBucket = object({
	cost_micros: number(),
	group_key: string(),
	pending: boolean().optional(),
	period_end: datetime(),
	period_start: datetime()
});
var zUsageGroupLabel = object({
	cost_kind: _enum(["gpu", "storage"]).optional(),
	deployment_id: string().optional(),
	deployment_name: string().optional(),
	display_name: string().optional(),
	email: string().optional(),
	former_member: boolean().optional(),
	key: string(),
	key_name: string().optional(),
	key_prefix: string().optional(),
	key_revoked: boolean().optional(),
	kind: _enum([
		"api_key",
		"session",
		"deployment"
	]).optional(),
	owner_display_name: string().optional(),
	owner_email: string().optional(),
	owner_user_id: string().optional(),
	provider: string().optional(),
	provider_display_name: string().optional()
});
/**
* Present, with empty groups, buckets and breakdown, when the requested grouping is not served for this workspace. Render as unavailable, not as zero spend.
*/
var zUsageNotAvailable = object({ reason: _enum([
	"no_attribution_source",
	"filter_needs_ledger",
	"too_many_deployments",
	"deployments_unavailable"
]) });
/**
* Mixed units, deliberately. `spend_micros` here (and `cost_micros` on UsageBucket / UsageBreakdownRow) is genuinely MICROS -- 1/1,000,000 of the currency unit -- because it comes from Metronome's usage figures. The `balance` breakdown below is CENTS, and its `*_micros` names are a misnomer; use its `*_cents` fields. `balance` is omitted, never null, when it could not be read, the workspace has no billing account, or the caller may not see it (can_view_workspace_usage is false).
*/
var zUsageSummary = object({
	balance: zUsageBalance.optional(),
	spend_micros: number()
});
object({
	as_of: datetime().optional(),
	attribution_since: datetime().optional(),
	breakdown: array(zUsageBreakdownRow),
	buckets: array(zUsageBucket),
	ending_before: datetime(),
	granularity: _enum([
		"hour",
		"day",
		"month"
	]),
	group_by: _enum([
		"model",
		"endpoint",
		"product",
		"product_line",
		"person",
		"source"
	]),
	group_labels: array(zUsageGroupLabel).optional(),
	groups: array(string()),
	not_available: zUsageNotAvailable.optional(),
	served_from: _enum(["ledger", "invoice"]).optional(),
	starting_on: datetime(),
	summary: zUsageSummary
});
object({
	modified: bigint().min(BigInt("-9223372036854775808"), { error: "Invalid value: Expected int64 to be >= -9223372036854775808" }).max(BigInt("9223372036854775807"), { error: "Invalid value: Expected int64 to be <= 9223372036854775807" }).optional(),
	path: string().optional(),
	size: int().optional()
});
object({
	id: string(),
	status: string()
});
/**
* Details of a single validation error encountered during asset operations.
*/
var zValidationError = object({
	code: string(),
	field: string(),
	message: string()
});
/**
* Result of validating a set of asset operations.
*/
var zValidationResult = object({
	errors: array(zValidationError).optional(),
	is_valid: boolean(),
	warnings: array(zValidationError).optional()
});
object({
	content_length: bigint().min(BigInt("-9223372036854775808"), { error: "Invalid value: Expected int64 to be >= -9223372036854775808" }).max(BigInt("9223372036854775807"), { error: "Invalid value: Expected int64 to be <= 9223372036854775807" }),
	content_type: string().optional(),
	filename: string().optional(),
	name: string().optional(),
	preview_image: string().optional(),
	tags: array(string()).optional(),
	validation: zValidationResult.optional()
});
object({ url: string() });
/**
* The user a web session belongs to
*/
var zWebSessionUser = object({
	email: string(),
	email_verified: boolean(),
	id: string(),
	name: string().optional(),
	sign_in_provider: string().optional()
});
/**
* The live web session and the user it belongs to
*/
var zWebSessionResponse = object({
	absolute_expires_at: datetime(),
	csrf_token: string(),
	expires_at: datetime(),
	has_personal_workspace: boolean(),
	user: zWebSessionUser
});
object({ workflow_api_json: record(string(), unknown()) });
/**
* Response containing assets associated with a workflow.
*/
var zWorkflowApiAssetsResponse = object({ assets: array(zAssetInfo) });
/**
* Reference to the parent workflow from which this workflow was forked.
*/
var zWorkflowForkedFrom = object({
	workflow_id: string().optional(),
	workflow_version_id: string().optional()
});
object({
	assets: array(zAssetInfo),
	listed: boolean(),
	publish_time: datetime().nullish(),
	share_id: string(),
	workflow_id: string()
});
/**
* Full workflow entity including metadata and version history.
*/
var zWorkflowResponse = object({
	created_at: datetime(),
	created_by: string(),
	default_view: _enum(["workflow", "app"]).optional(),
	description: string().optional(),
	forked_from: zWorkflowForkedFrom.optional(),
	id: string(),
	latest_version: int(),
	name: string().optional(),
	project_id: string().optional(),
	updated_at: datetime()
});
/**
* Paginated list of saved workflows.
*/
var zWorkflowListResponse = object({
	data: array(zWorkflowResponse),
	pagination: zPaginationInfo
});
/**
* The sidebar file a workflow was copied from, when the two agree. No content and no userdata id: open the path through the userdata API.
*/
var zWorkflowSidebarFileResponse = object({
	modified: bigint().min(BigInt("-9223372036854775808"), { error: "Invalid value: Expected int64 to be >= -9223372036854775808" }).max(BigInt("9223372036854775807"), { error: "Invalid value: Expected int64 to be <= 9223372036854775807" }),
	path: string(),
	size: int()
});
object({
	default_view: _enum(["workflow", "app"]).optional(),
	description: string().max(2e3).optional(),
	forked_from_workflow_id: string().max(128).optional(),
	forked_from_workflow_version_id: string().max(128).optional(),
	name: string().max(255).optional()
});
/**
* Full workflow version including the serialized workflow JSON.
*/
var zWorkflowVersionContentResponse = object({
	created_at: datetime(),
	created_by: string(),
	dependency_asset_ids: array(string()).optional(),
	id: string(),
	version: int(),
	workflow_json: record(string(), unknown())
});
object({
	created_at: datetime(),
	created_by: string(),
	id: string(),
	latest_version: int(),
	version: int()
});
object({
	created_at: datetime(),
	id: string(),
	name: string(),
	type: _enum(["personal", "team"])
});
/**
* Metadata for a workspace-scoped API key (secret is never returned).
*/
var zWorkspaceApiKeyInfo = object({
	created_at: datetime(),
	description: string().max(5e3),
	expires_at: datetime().optional(),
	id: uuid(),
	key_prefix: string(),
	last_used_at: datetime().optional(),
	name: string(),
	revoked_at: datetime().optional(),
	user_id: string(),
	workspace_id: string()
});
object({ api_keys: array(zWorkspaceApiKeyInfo) });
/**
* Reasons creation is unavailable. Returned beside can_create_workspace false or on a creation refusal; first applicable reason wins.
*/
var zWorkspaceCreationDenials = object({ can_create_workspace: _enum(["organization_managed", "owned_workspace_limit"]).optional() });
/**
* Standard error response with a machine-readable code and human-readable message.
*/
var zErrorResponse = object({
	code: string(),
	denied_reasons: zWorkspaceCreationDenials.optional(),
	details: record(string(), unknown()).optional(),
	message: string(),
	organization_id: string().optional()
});
union([
	zErrorResponse,
	zAuthTypeNotAllowedError,
	zPlatformPassthroughBody
]);
union([zErrorResponse, zPlatformPassthroughBody]);
union([zErrorResponse, zAuthTypeNotAllowedError]);
union([zErrorResponse, zMediaQueryError]);
union([zOAuthRegisterError, zErrorResponse]);
object({
	code: _enum(["OWNED_WORKSPACE_LIMIT"]),
	denied_reasons: zWorkspaceCreationDenials,
	max_owned_workspaces: int(),
	message: string()
});
/**
* Present only for can_delete_workspace denied with plan_ending when all live subscription rows carry a known future cancel_at. This is guidance, not a promise that deletion will succeed at that time; writes recheck.
*/
var zWorkspaceDeletionDenialParams = object({ effective_at: datetime().optional() });
/**
* Optional facts for the matching denied_reasons key; absent facts are unknown and must not be inferred from other fields.
*/
var zBillingCapabilityDenialParams = object({ can_delete_workspace: zWorkspaceDeletionDenialParams.optional() });
/**
* Effective billing UI guidance for one authenticated user and workspace.
*/
var zBillingCapabilitiesResponse = object({
	auto_top_up_enabled: boolean(),
	auto_top_up_member_view: zAutoTopUpMemberView.optional(),
	auto_top_up_setup: zAutoTopUpSetup.optional(),
	billing_notice_audience: _enum([
		"none",
		"team",
		"personal"
	]).optional(),
	billing_web_checkout_ui: _enum(["embedded", "full_page"]),
	billing_web_topup_hosted_methods: boolean().optional().default(false),
	cancel_takes_effect_immediately: boolean().optional(),
	capabilities: zBillingCapabilities,
	denied_reason_params: zBillingCapabilityDenialParams.optional(),
	denied_reasons: zBillingCapabilityDenials.optional(),
	ending_notice_starts_at: datetime().optional(),
	expires_at: datetime(),
	has_parked_billing_operation: boolean().optional(),
	has_resumable_held_jobs: boolean().optional(),
	payment_recovery_available: boolean().optional(),
	plan_kind: _enum([
		"none",
		"self_serve",
		"sales_managed"
	]).optional(),
	primary_billing_action: _enum([
		"update_payment",
		"subscribe",
		"resubscribe",
		"add_credits",
		"none"
	]).optional(),
	recovery_route: _enum([
		"none",
		"resubscribe",
		"contact_sales"
	]).optional(),
	resolved_for: zBillingCapabilityScope,
	revision: bigint().min(BigInt("-9223372036854775808"), { error: "Invalid value: Expected int64 to be >= -9223372036854775808" }).lte(BigInt(9007199254740991)),
	rollout_defaults_applied: zBillingCapabilityRolloutDefaults,
	subscription_state_authoritative: boolean().optional()
});
/**
* One live deployment of the workspace, as the editor's switcher shows it.
*/
var zWorkspaceDeployment = object({
	build_id: string().optional(),
	build_name: string().optional(),
	can_start: boolean(),
	created_at: datetime(),
	deployment_id: string(),
	deployment_name: string().optional(),
	release_id: string(),
	release_version: int().optional(),
	status: _enum([
		"queued",
		"provisioning",
		"starting",
		"ready",
		"unhealthy",
		"stopping",
		"stop_failed",
		"stopped",
		"failed"
	])
});
/**
* Which step the CPU server of the deployment this browser's editor runs on is on.
*/
var zWorkspaceDeploymentCpuServer = object({
	cpu_server: _enum([
		"none",
		"creating",
		"building",
		"created"
	]),
	deployment_id: string().optional()
});
object({
	builds_visible: boolean(),
	default_deployment_id: string().optional(),
	gone_default_deployment_id: string().optional(),
	gone_picked_deployment_id: string().optional(),
	items: array(zWorkspaceDeployment),
	pick_source: _enum(["browser", "workspace_default"]).optional(),
	picked_deployment_id: string().optional()
});
/**
* Per-member action guidance for the authenticated actor; render each field as received rather than deriving it from roles.
*/
var zWorkspaceMemberCapabilities = object({
	can_change_role: boolean(),
	can_remove: boolean(),
	can_set_credit_limit: boolean()
});
/**
* Workspace member with profile and role information.
*/
var zMember = object({
	capabilities: zWorkspaceMemberCapabilities.optional(),
	email: string(),
	id: string(),
	is_original_owner: boolean(),
	joined_at: datetime(),
	managed_by_directory: boolean().optional(),
	name: string(),
	role: _enum(["owner", "member"]),
	workspace_admin: boolean().optional()
});
object({
	members: array(zMember),
	pagination: zPaginationInfo
});
/**
* Workspace-switcher display fact, not spend authorization or plan-action eligibility. Uses billing subscription-state precedence: ending, scheduled changes and activating display as active; renewal payment failures confirmed by the provider display as payment_due. Unknown or unavailable facts omit the entire summary; clients must not infer no_plan from omission.
*/
var zWorkspacePlanSummary = object({
	plan_name: string().nullable(),
	status: _enum([
		"active",
		"no_plan",
		"paused",
		"payment_due",
		"ended"
	])
});
/**
* Abbreviated workspace metadata used in list responses.
*/
var zWorkspaceSummary = object({
	id: string(),
	name: string(),
	type: _enum(["personal", "team"])
});
/**
* Response containing the issued Cloud JWT and its expiry.
*/
var zExchangeTokenResponse = object({
	expires_at: datetime(),
	permissions: array(string()),
	role: _enum(["owner", "member"]),
	token: string(),
	user_id: string(),
	workspace: zWorkspaceSummary
});
/**
* Workspace entity annotated with the requesting user's role.
*/
var zWorkspaceWithRole = object({
	created_at: datetime(),
	id: string(),
	joined_at: datetime(),
	name: string(),
	plan_summary: zWorkspacePlanSummary.optional(),
	role: _enum(["owner", "member"]),
	subscription_tier: zSubscriptionTier.optional(),
	type: _enum(["personal", "team"]),
	workspace_admin: boolean().optional()
});
object({
	can_create_workspace: boolean(),
	default_workspace_id: string().optional(),
	denied_reasons: zWorkspaceCreationDenials.optional(),
	max_owned_workspaces: int(),
	workspaces: array(zWorkspaceWithRole)
});
/**
* Represents a user-owned asset (image, video, or other generated output).
*/
var zAssetWritable = object({
	blocked_by_model_policy: boolean().optional(),
	created_at: datetime(),
	display_name: string().nullish(),
	file_path: string().nullish(),
	hash: string().regex(/^blake3:[a-f0-9]{64}$/).optional(),
	id: uuid(),
	is_immutable: boolean().optional(),
	job_id: uuid().nullish(),
	last_access_time: datetime().optional(),
	loader_path: string().nullish(),
	mime_type: string().optional(),
	name: string(),
	preview_id: uuid().nullish(),
	preview_url: url().optional(),
	project_id: string().optional(),
	short_url: string().nullish(),
	size: bigint().min(BigInt("-9223372036854775808"), { error: "Invalid value: Expected int64 to be >= -9223372036854775808" }).max(BigInt("9223372036854775807"), { error: "Invalid value: Expected int64 to be <= 9223372036854775807" }).optional(),
	tags: array(string()).optional(),
	updated_at: datetime(),
	user_metadata: record(string(), unknown()).optional()
});
zAssetWritable.and(object({ created_new: boolean() }));
/**
* One immutable save: the flat CCCJSON read plus the status of the catalog revision that holds it and its save time.
*/
var zCccHistoryItemWritable = object({
	catalog_status: _enum([
		"draft",
		"published",
		"reverted",
		"archived"
	]),
	saved_at: datetime()
});
object({
	has_more: boolean(),
	items: array(zCccHistoryItemWritable),
	next_cursor: string().optional()
});
object({
	assets: array(zAssetWritable),
	has_more: boolean(),
	next_cursor: string().optional(),
	total: int()
});
string();
string();
string();
string();
string();
object({ resourcePath: string().regex(/^[a-zA-Z0-9._-]+$/) });
object({ path: string() });
object({ path: string() });
object({ workflow_id: string() });
/**
* Current draft snapshot
*/
var zAgentGetDraftResponse = zAgentDraftSnapshot;
object({
	token: string().optional(),
	workspace_id: string().optional()
});
object({ "X-Comfy-Project-ID": string().optional() });
object({
	thread_id: uuid().optional(),
	message_id: uuid().optional()
});
object({
	complete: boolean().optional(),
	executions: array(object({
		job_id: string().min(1),
		paid: boolean().nullable(),
		partner: boolean().nullable(),
		status: string(),
		submitted_at: datetime()
	})).optional(),
	message_id: string().optional(),
	schema_version: _enum(["agent-executions.v1"]),
	thread_id: string().optional(),
	turn_id: string().optional()
});
object({ "X-Comfy-Project-ID": string().optional() });
object({ thread_id: uuid().optional() });
object({
	message_id: string().optional(),
	step: int().gte(0),
	turn_id: string()
});
object({
	after_seconds: int().optional(),
	kind: _enum([
		"proceed",
		"wait",
		"pause",
		"fail"
	]),
	message: string().optional(),
	position: int().optional(),
	reason: string().optional()
});
record(string(), unknown());
string();
record(string(), unknown());
record(string(), unknown());
string();
record(string(), unknown());
string();
string();
string();
object({ name: string().max(64).regex(/^[A-Za-z0-9._-]*[A-Za-z0-9_-][A-Za-z0-9._-]*$/) });
_void();
object({ "X-Comfy-Project-ID": string().optional() });
object({
	limit: int().gte(1).lte(100).optional().default(20),
	after: string().optional(),
	workflow_id: string().min(1).max(128).optional()
});
object({ "X-Comfy-Project-ID": string().optional() });
object({ "X-Comfy-Project-ID": string().optional() });
object({ id: uuid() });
_void();
object({ "X-Comfy-Project-ID": string().optional() });
object({
	id: string(),
	ask_id: string()
});
object({ "X-Comfy-Project-ID": string().optional() });
object({ id: string() });
array(zAgentMessage);
object({ "X-Comfy-Project-ID": string().optional() });
object({ id: string() });
object({ "X-Comfy-Project-ID": string().optional() });
object({
	id: string(),
	message_id: string()
});
object({ "X-Comfy-Project-ID": string().optional() });
object({ id: uuid() });
object({ "X-Comfy-Project-ID": string().optional() });
object({
	include_tags: array(string()).optional(),
	exclude_tags: array(string()).optional(),
	tags_all: array(string()).optional(),
	tags_any: array(string()).optional(),
	tags_none: array(string()).optional(),
	name_contains: string().optional(),
	metadata_filter: string().optional(),
	limit: int().gte(1).lte(500).optional().default(20),
	offset: int().gte(0).optional().default(0),
	sort: _enum([
		"name",
		"created_at",
		"updated_at",
		"size",
		"last_access_time"
	]).optional().default("created_at"),
	order: _enum(["asc", "desc"]).optional().default("desc"),
	include_public: boolean().optional().default(true),
	workspace_library: boolean().optional().default(false),
	hash: string().optional(),
	after: string().optional(),
	capped_total: boolean().optional().default(true),
	include_total: boolean().optional().default(true)
});
object({
	file: string(),
	hash: string().regex(/^(blake3|sha256):[a-f0-9]{64}$/).optional(),
	id: uuid().optional(),
	mime_type: string().optional(),
	name: string().optional(),
	preview_id: uuid().optional(),
	tags: string().optional(),
	user_metadata: string().optional()
});
object({ "X-Comfy-Project-ID": string().optional() });
object({ id: uuid() });
_void();
object({ id: uuid() });
object({
	mime_type: string().optional(),
	name: string().optional(),
	preview_id: uuid().optional(),
	user_metadata: record(string(), unknown()).optional()
});
object({ id: uuid() });
object({ id: string() });
object({
	disposition: _enum(["inline", "attachment"]).optional().default("attachment"),
	workspace_id: string().optional()
});
string();
object({ tags: array(string()).min(1) });
object({ id: uuid() });
object({ tags: array(string()).min(1).max(64) });
object({ id: uuid() });
object({
	preview_id: uuid().optional(),
	source_url: url(),
	tags: array(string()).max(64).optional(),
	user_metadata: record(string(), unknown()).optional()
});
union([zAssetCreated, zAssetDownloadResponse]);
object({
	asset_ids: array(string()).optional(),
	include_previews: boolean().optional().default(false),
	job_asset_name_filters: record(string(), array(string()).min(1)).optional(),
	job_ids: array(string()).optional(),
	naming_strategy: _enum([
		"group_by_job_id",
		"preserve",
		"asset_id",
		"group_by_job_time"
	]).optional().default("group_by_job_time")
});
object({ "X-Comfy-Project-ID": string().optional() });
object({ exportName: string().regex(/^[a-zA-Z0-9_-]+\.zip$/) });
object({
	hash: string().regex(/^blake3:[a-f0-9]{64}$/),
	mime_type: string().optional(),
	name: string().optional(),
	tags: array(string()).min(1).max(64),
	user_metadata: record(string(), unknown()).optional()
});
object({ "X-Comfy-Project-ID": string().optional() });
/**
* Success
*/
var zPostAssetsFromWorkflowResponse = zWorkflowApiAssetsResponse;
object({ hash: string().regex(/^blake3:[a-f0-9]{64}$/) });
object({
	marked: int().optional(),
	status: string().optional()
});
object({ url: url() });
object({ roots: array(string()).optional() });
object({ status: string().optional() });
object({ status: string().optional() });
record(string(), unknown());
object({
	include_tags: array(string()).optional(),
	exclude_tags: array(string()).optional(),
	tags_all: array(string()).optional(),
	tags_any: array(string()).optional(),
	tags_none: array(string()).optional(),
	name_contains: string().optional(),
	metadata_filter: string().optional(),
	limit: int().gte(1).lte(1e3).optional().default(100),
	include_public: boolean().optional().default(true)
});
object({
	filename: string(),
	resumable: boolean().optional().default(false),
	size_bytes: bigint().min(BigInt("-9223372036854775808"), { error: "Invalid value: Expected int64 to be >= -9223372036854775808" }).max(BigInt("9223372036854775807"), { error: "Invalid value: Expected int64 to be <= 9223372036854775807" }),
	tags: array(string()),
	upload_analytics: zModelUploadAnalytics.optional()
});
object({ Origin: string().optional() });
/**
* Signed upload URL or resumable session for one staged object
*/
var zStartModelUploadResponse = zModelUploadStarted;
object({
	filename: string(),
	tags: array(string()),
	upload_analytics: zModelUploadAnalytics.optional()
});
object({ upload_id: string() });
/**
* Accepted; a task stores the file as an asset
*/
var zCompleteModelUploadResponse = zAssetDownloadResponse;
object({ upload_id: uuid() });
_void();
/**
* The live session
*/
var zGetSessionResponse = zWebSessionResponse;
var zDiscoverSsoBody = object({ email: string().max(320) });
/**
* Whether the email's domain belongs to an SSO organization
*/
var zDiscoverSsoResponse = zSsoDiscoverResponse;
_void();
object({
	threshold_credits: bigint().min(BigInt("-9223372036854775808"), { error: "Invalid value: Expected int64 to be >= -9223372036854775808" }).max(BigInt("9223372036854775807"), { error: "Invalid value: Expected int64 to be <= 9223372036854775807" }),
	target_credits: bigint().min(BigInt("-9223372036854775808"), { error: "Invalid value: Expected int64 to be >= -9223372036854775808" }).max(BigInt("9223372036854775807"), { error: "Invalid value: Expected int64 to be <= 9223372036854775807" }),
	monthly_budget_cents: bigint().min(BigInt("-9223372036854775808"), { error: "Invalid value: Expected int64 to be >= -9223372036854775808" }).max(BigInt("9223372036854775807"), { error: "Invalid value: Expected int64 to be <= 9223372036854775807" }).optional()
});
object({ id: string() });
_void();
object({ id: string() });
object({ id: string() });
object({
	page: int().gte(1).optional().default(1),
	limit: int().gte(1).lte(100).optional().default(20),
	scope: _enum([
		"self",
		"workspace",
		"user"
	]).optional(),
	user_id: string().optional(),
	spend_source: string().max(200).optional(),
	filter: string().optional(),
	start_date: datetime().optional(),
	end_date: datetime().optional()
});
/**
* Paginated billing events
*/
var zGetBillingEventsResponse = zBillingEventsResponse;
object({ id: string() });
object({ id: string() });
/**
* Canceled; nothing was charged. Also returned for an operation already discarded or expired without authentication, so a repeat is safe.
*/
var zCancelBillingOpResponse = zBillingOpCancelResponse;
object({ id: string() });
/**
* Saved payment methods
*/
var zListSavedPaymentMethodsResponse = array(zSavedPaymentMethod);
/**
* Available plans with pricing
*/
var zGetBillingPlansResponse = zBillingPlansResponse;
_void();
var zCancelSubscriptionResponse2 = union([zCancelSubscriptionResponse, zCancelSubscriptionAcceptedResponse]);
object({ cursor: string().optional() });
object({ id: string() });
object({ id: string().max(64) });
object({
	group_by: _enum([
		"model",
		"endpoint",
		"product",
		"product_line",
		"person",
		"source"
	]).optional().default("model"),
	filter_product_line: string().max(200).optional(),
	filter_model: string().max(200).optional(),
	filter_person: string().max(200).optional(),
	filter_source: string().max(200).optional(),
	project: string().max(200).optional(),
	granularity: _enum([
		"hour",
		"day",
		"month"
	]).optional().default("month"),
	starting_on: datetime().optional(),
	ending_before: datetime().optional(),
	months: int().gte(1).lte(24).optional().default(6)
});
/**
* The posted node types and models Comfy Cloud is missing
*/
var zCheckCloudCompatibilityResponse = zCloudCompatibility;
record(string(), unknown());
object({
	name: string().max(200).nullish(),
	workflow: record(string(), unknown()).nullish()
});
/**
* Bundle stored on comfy-builder
*/
var zCreateDeployBundleResponse = object({
	bundle_id: uuid(),
	expires_at: datetime(),
	url: url(),
	workspace_id: string()
});
object({
	custom_nodes: int(),
	models: int()
});
/**
* Embedding names
*/
var zGetEmbeddingsResponse = array(string());
object({ "X-Comfy-Project-ID": string().optional() });
array(zModelFolder);
object({ "X-Comfy-Project-ID": string().optional() });
object({ folder: string() });
array(zModelFile);
object({
	folder: string(),
	path_index: int(),
	filename: string()
});
object({ id: string() });
object({ "X-Comfy-Project-ID": string().optional() });
/**
* URL paths (relative to web root) of available extension JS files
*/
var zGetExtensionsResponse = array(string());
/**
* Success
*/
var zGetFeaturesResponse = object({
	agent: object({ state: _enum(["ready"]) }).optional(),
	"agent-credit-usage-summary": _enum(["control", "treatment"]).optional(),
	"agent-free-use-message-placement": _enum([
		"control",
		"top-banner",
		"near-composer",
		"above-input",
		"inside-input"
	]).optional().default("control"),
	agent_gratis_local_arm: _enum(["control", "treatment"]).optional(),
	agent_proactive_greeting_assignment: zAgentProactiveGreetingAssignment.optional(),
	billing_web_url: string().optional(),
	can_run_partner_nodes: boolean().optional(),
	deploy_to_cloud: boolean().optional(),
	free_tier_balance: object({
		allowance: int(),
		remaining: int(),
		used: int()
	}).optional(),
	free_tier_offer: object({
		job_allowance: int(),
		requires_google_sign_in: boolean()
	}).optional(),
	max_upload_size: int().optional(),
	model_upload_folders: array(string()).optional(),
	new_free_tier_subscriptions: boolean().optional(),
	open_on_cloud_enabled: boolean().optional(),
	open_on_cloud_model_upload_enabled: boolean().optional(),
	open_on_cloud_use_local_agent_enabled: boolean().optional(),
	private_workflow_links_enabled: boolean().optional(),
	"prompt-editor-surface": _enum(["control", "panel"]).optional(),
	server_boot_id: string().optional(),
	sso_enabled: boolean().optional(),
	stripe_publishable_key: string().optional(),
	supports_preview_metadata: boolean().optional(),
	web_session_probe: boolean().optional()
});
object({ filename: string() });
object({
	mask: string().nullish(),
	paint: string().nullish(),
	painted: string().nullish(),
	painted_masked: string().nullish()
});
object({
	free_memory: boolean().optional(),
	unload_models: boolean().optional()
});
object({ key: zGlobalSettingKey });
_void();
object({ key: zGlobalSettingKey });
record(string(), zGlobalSubgraphInfo);
object({ id: string() });
object({ "X-Comfy-Project-ID": string().optional() });
object({ prompt_id: string() });
object({
	max_items: int().optional(),
	offset: int().optional().default(0)
});
object({ prompt_id: string() });
object({ type: _enum([
	"tag",
	"model",
	"custom_node"
]).optional() });
object({ username: string() });
object({ username: string() });
object({ username: string() });
object({
	cursor: string().optional(),
	limit: int().gte(1).lte(100).optional().default(20),
	search: string().optional(),
	tag: string().optional(),
	username: string().optional(),
	detail: boolean().optional().default(false),
	status: array(zHubWorkflowStatus).optional()
});
object({ share_id: string() });
_void();
object({ share_id: string() });
/**
* Hub workflow detail
*/
var zGetHubWorkflowResponse = zHubWorkflowDetail;
object({ status: array(zHubWorkflowStatus).optional() });
array(zHubWorkflowTemplateEntry);
record(string(), unknown());
object({ "X-Comfy-Project-ID": string().optional() });
object({ token: string() });
object({ job_id: string() });
object({ job_id: string() });
object({ job_id: uuid() });
object({ "X-Comfy-Project-ID": string().optional() });
object({
	status: string().optional(),
	workflow_id: string().optional(),
	output_type: _enum([
		"image",
		"video",
		"audio",
		"3d"
	]).optional(),
	sort_by: _enum(["create_time", "execution_time"]).optional().default("create_time"),
	sort_order: _enum(["asc", "desc"]).optional().default("desc"),
	after: string().optional(),
	offset: int().gte(0).optional().default(0),
	limit: int().gte(1).lte(1e3).optional().default(100),
	capped_total: boolean().optional().default(true)
});
object({ job_id: uuid() });
_void();
object({ job_id: uuid() });
object({ short_link: _enum(["ephemeral_tool_chain", "default"]).optional() });
object({ job_id: uuid() });
object({
	limit: int().gte(1).lte(500).optional().default(20),
	offset: int().gte(0).optional().default(0)
});
object({ job_id: uuid() });
object({ folder: string() });
record(string(), unknown());
object({ "X-Comfy-Project-ID": string().optional() });
object({ include_user_models: boolean().optional().default(false) });
record(string(), zNodeInfo);
object({ node_class: string() });
object({ id: string() });
object({ id: string() });
object({ id: string() });
object({ id: string() });
object({
	id: string(),
	userId: string()
});
_void();
object({
	id: string(),
	userId: string()
});
object({
	"X-Comfy-Project-ID": string().optional(),
	"Comfy-Loaded-Release": string().optional()
});
object({ prompt_id: string() });
object({ "X-Comfy-Project-ID": string().optional() });
object({ "X-Comfy-Project-ID": string().optional() });
object({ id: uuid() });
_void();
object({ id: uuid() });
object({ id: uuid() });
record(string(), unknown());
record(string(), unknown());
record(string(), unknown());
object({ id: string() });
object({ value: unknown().optional() });
unknown();
object({ id: string() });
object({ value: unknown().optional() });
object({
	prefix: string().optional(),
	limit: int().gte(1).lte(1e3).optional().default(100),
	offset: int().gte(0).optional().default(0),
	order: _enum(["count_desc", "name_asc"]).optional().default("count_desc"),
	include_zero: boolean().optional().default(false),
	include_public: boolean().optional().default(true)
});
object({
	task_name: string().optional(),
	idempotency_key: string().optional(),
	status: string().optional(),
	created_after: datetime().optional(),
	created_before: datetime().optional(),
	sort_order: _enum(["asc", "desc"]).optional().default("desc"),
	offset: int().gte(0).optional().default(0),
	limit: int().gte(1).lte(100).optional().default(20)
});
object({ task_id: uuid() });
_void();
object({ task_id: uuid() });
/**
* Success - Task details retrieved
*/
var zGetTaskResponse = zTaskResponse;
object({
	image: string(),
	overwrite: string().optional(),
	subfolder: string().optional(),
	type: string().optional()
});
object({ "X-Comfy-Project-ID": string().optional() });
/**
* Image uploaded successfully
*/
var zUploadImageResponse = object({
	name: string().optional(),
	subfolder: string().optional(),
	type: string().optional()
});
object({
	image: string(),
	original_ref: string()
});
object({ "X-Comfy-Project-ID": string().optional() });
object({
	name: string().optional(),
	subfolder: string().optional(),
	type: string().optional()
});
string();
object({ upload_id: string() });
union([zInputUploadResponse, zWorkflowResponse]);
object({
	dir: string().optional(),
	recurse: boolean().optional().default(false),
	split: boolean().optional().default(false),
	full_info: boolean().optional().default(false)
});
object({ file: string() });
_void();
object({ file: string() });
string();
string();
object({ file: string() });
object({
	overwrite: _enum(["true", "false"]).optional().default("true"),
	full_info: _enum(["true", "false"]).optional().default("false")
});
object({
	file: string(),
	dest: string()
});
object({ overwrite: _enum(["true", "false"]).optional().default("true") });
object({ file: string() });
_void();
object({ file: string() });
object({ file: string() });
object({
	migrated: boolean(),
	storage: string()
});
object({
	kind: array(_enum([
		"save",
		"publish",
		"discard",
		"revert"
	])).max(4).optional(),
	actor_uid: string().min(1).max(200).optional(),
	type: array(_enum([
		"model",
		"workflow",
		"app"
	])).max(3).optional(),
	since: datetime().optional(),
	until: datetime().optional(),
	limit: int().gte(1).lte(100).optional().default(50),
	cursor: string().max(256).optional()
});
string();
object({ "X-Comfy-Catalog-Authority": string().optional() });
object({
	kind: _enum([
		"MODEL",
		"WORKFLOW",
		"APP"
	]),
	limit: int().gte(1).lte(24).optional().default(24),
	cursor: string().max(4096).optional(),
	locale: _enum([
		"en",
		"zh-CN",
		"ja",
		"zh-TW",
		"ko",
		"es",
		"pt-BR",
		"ru",
		"fr",
		"tr",
		"ar"
	]).optional().default("en"),
	q: string().max(300).optional(),
	sort: _enum([
		"popular",
		"name",
		"newest",
		"priceAsc",
		"priceDesc"
	]).optional().default("popular"),
	category: array(string().max(200)).max(30).optional(),
	model: array(string().max(200)).max(30).optional(),
	use: array(string().max(200)).max(30).optional(),
	modality: array(string().max(200)).max(30).optional(),
	provider: array(string().max(200)).max(30).optional(),
	capability: array(string().max(200)).max(30).optional(),
	author: string().min(1).max(30).optional()
});
object({
	limit: int().gte(1).lte(100).optional().default(24),
	cursor: string().max(200).optional()
});
object({ username: string().min(1).max(30) });
object({
	expected_draft_rev: bigint().gte(BigInt(1)).max(BigInt("9223372036854775807"), { error: "Invalid value: Expected int64 to be <= 9223372036854775807" }),
	items: array(zCccjson).min(1).max(100)
});
object({ "Idempotency-Key": string().min(1).max(200) });
array(zCccjson);
object({
	"Idempotency-Key": string().min(1).max(200),
	Prefer: _enum(["return=minimal"]).optional()
});
object({ "Idempotency-Key": string().min(1).max(200) });
object({
	expected_draft_rev: bigint().gte(BigInt(1)).max(BigInt("9223372036854775807"), { error: "Invalid value: Expected int64 to be <= 9223372036854775807" }),
	expected_revision_uid: uuid()
});
object({ "Idempotency-Key": string().min(1).max(200) });
object({ uid: uuid() });
object({ uid: uuid() });
object({ "Idempotency-Key": string().min(1).max(200) });
object({ uid: uuid() });
object({
	expected_draft_rev: bigint().gte(BigInt(1)).max(BigInt("9223372036854775807"), { error: "Invalid value: Expected int64 to be <= 9223372036854775807" }),
	expected_revision_uid: uuid(),
	source_revision_uid: uuid()
});
object({ "Idempotency-Key": string().min(1).max(200) });
object({ uid: uuid() });
intersection(unknown(), object({
	change_id: string().min(1).max(128).regex(/^[A-Za-z0-9][A-Za-z0-9._-]*$/).optional(),
	expected_draft_rev: int().gte(1),
	file: string().optional(),
	name: string().min(1).max(500),
	originating_entity_uid: uuid(),
	role: string().min(1).max(500),
	upload_token: string().min(1).max(8192).optional()
}));
object({ "Idempotency-Key": string().min(1).max(200) });
object({ "Idempotency-Key": string().min(1).max(200) });
object({ uid: uuid() });
intersection(unknown(), object({
	change_id: string().min(1).max(128).regex(/^[A-Za-z0-9][A-Za-z0-9._-]*$/).optional(),
	expected_draft_rev: int().gte(1),
	expected_revision_uid: uuid(),
	file: string().optional(),
	name: string().min(1).max(500),
	upload_token: string().min(1).max(8192).optional()
}));
object({ "Idempotency-Key": string().min(1).max(200) });
object({ uid: uuid() });
object({ "Idempotency-Key": string().min(1).max(200) });
object({
	representation: _enum([
		"page",
		"selection",
		"detail"
	]).optional(),
	limit: int().gte(1).lte(100).optional().default(50),
	cursor: string().max(2048).optional(),
	sort: _enum(["name", "latest"]).optional().default("name"),
	change: _enum(["new", "updates"]).optional(),
	uid: uuid().optional(),
	search: string().max(300).optional(),
	author_uid: string().min(1).optional(),
	saved_by: string().min(1).optional(),
	change_id: string().min(1).max(128).regex(/^[A-Za-z0-9][A-Za-z0-9._-]*$/).optional(),
	tags: array(string().min(1).max(200)).max(30).optional(),
	types: array(_enum([
		"model",
		"workflow",
		"app",
		"media",
		"template_set"
	])).max(5).optional(),
	statuses: array(_enum([
		"NEW",
		"APPROVED",
		"DEFERRED",
		"DELETED"
	])).max(4).optional()
});
object({ "Idempotency-Key": string().min(1).max(200) });
object({ "X-Comfy-Catalog-Authority": string().optional() });
object({
	q: string().max(300).optional(),
	slug: string().optional(),
	kind: _enum([
		"MODEL",
		"WORKFLOW",
		"APP"
	]).optional(),
	type: _enum([
		"model",
		"workflow",
		"app",
		"template_set"
	]).optional(),
	surface: _enum([
		"hub",
		"cloud_templates",
		"local_templates",
		"desktop_starters",
		"nvidia_performance_tests"
	]).optional(),
	tag: string().max(200).optional(),
	use_case: string().max(200).optional(),
	sort: _enum(["sort_order", "title"]).optional().default("sort_order"),
	limit: int().gte(1).lte(100).optional().default(20),
	cursor: string().max(4096).optional(),
	workflow_slug: string().min(1).max(300).optional()
});
object({ "X-Comfy-Catalog-Authority": string().optional() });
object({ uid: string() });
object({ uid: uuid() });
object({
	limit: int().gte(1).lte(100).optional().default(20),
	cursor: string().max(256).optional()
});
object({
	source: string().max(20),
	id: string().max(500)
});
object({
	uid: uuid(),
	version: uuid()
});
string();
object({
	uid: uuid(),
	version: uuid()
});
object({ "X-Comfy-Catalog-Authority": string().optional() });
object({ locale: _enum([
	"en",
	"zh-CN",
	"ja",
	"zh-TW",
	"ko",
	"es",
	"pt-BR",
	"ru",
	"fr",
	"tr",
	"ar"
]).optional().default("en") });
object({
	types: array(_enum([
		"model",
		"workflow",
		"app"
	])).max(3).optional(),
	q: string().max(300).optional(),
	status: array(_enum([
		"not_live",
		"unpublished",
		"live",
		"scheduled",
		"hidden",
		"removed"
	])).max(6).optional(),
	saved_by: string().min(1).max(200).optional(),
	enabled: boolean().optional(),
	uid: array(uuid()).max(100).optional(),
	missing: array(_enum(["cover"])).max(1).optional(),
	sort: _enum(["saved_desc", "title_asc"]).optional().default("saved_desc"),
	limit: int().gte(1).lte(100).optional().default(50),
	cursor: string().max(2048).optional()
});
object({ items: array(zCccStaffPermissions) });
object({ account_id: string().min(1).max(128) });
object({ expected_version: bigint().gte(BigInt(1)).max(BigInt("9223372036854775807"), { error: "Invalid value: Expected int64 to be <= 9223372036854775807" }) });
_void();
object({
	can_edit: boolean(),
	can_manage_users: boolean(),
	can_publish: boolean(),
	can_transfer: boolean(),
	expected_version: bigint().gte(BigInt(0)).max(BigInt("9223372036854775807"), { error: "Invalid value: Expected int64 to be <= 9223372036854775807" })
});
object({ account_id: string().min(1).max(128) });
object({ email: email().max(254) });
object({
	account_id: string().min(1).max(128),
	display_name: string().max(200).optional()
});
object({
	rev: int().gte(1),
	uid: uuid(),
	version: uuid()
});
string();
object({
	rev: int().gte(1),
	uid: uuid(),
	version: uuid()
});
object({
	as_of: datetime(),
	next_visibility_at: datetime().nullable(),
	revision_id: bigint().gte(BigInt(1)).max(BigInt("9223372036854775807"), { error: "Invalid value: Expected int64 to be <= 9223372036854775807" }),
	token: string().regex(/^[0-9a-f]{64}$/),
	valid_until: datetime()
});
object({
	rev: bigint().gte(BigInt(1)).max(BigInt("9223372036854775807"), { error: "Invalid value: Expected int64 to be <= 9223372036854775807" }),
	uid: uuid()
});
object({ "X-Comfy-Catalog-Authority": string().optional() });
object({
	path: _enum([
		"/hub/models/",
		"/hub/workflows/",
		"/hub/apps/"
	]),
	locale: _enum([
		"en",
		"zh-CN",
		"ja",
		"zh-TW",
		"ko",
		"es",
		"pt-BR",
		"ru",
		"fr",
		"tr",
		"ar"
	]).optional().default("en"),
	revision_id: bigint().gte(BigInt(1)).max(BigInt("9223372036854775807"), { error: "Invalid value: Expected int64 to be <= 9223372036854775807" }).optional()
});
object({
	revision_id: bigint().min(BigInt("-9223372036854775808"), { error: "Invalid value: Expected int64 to be >= -9223372036854775808" }).max(BigInt("9223372036854775807"), { error: "Invalid value: Expected int64 to be <= 9223372036854775807" }),
	uids: array(uuid()).max(2e5)
});
object({
	type: _enum([
		"model",
		"workflow",
		"app",
		"template_set",
		"media"
	]),
	schema_version: int().gte(1)
});
object({
	limit: int().gte(1).lte(100).optional().default(100),
	cursor: string().min(1).max(2048).optional()
});
object({
	uid: uuid(),
	version: uuid()
});
string();
object({
	view: _enum(["LIVE", "DRAFT"]).optional().default("DRAFT"),
	now: datetime().optional()
});
object({
	filename: string(),
	workspace_id: string().optional()
});
object({ source: object({
	duration: number(),
	fps: number(),
	frames: int(),
	size: tuple([int(), int()])
}) });
object({
	filename: string(),
	type: string().optional(),
	subfolder: string().optional(),
	channel: string().optional(),
	res: int().gte(64).lte(1024).optional(),
	workspace_id: string().optional()
});
string();
object({
	filename: string(),
	type: string().optional(),
	subfolder: string().optional(),
	channel: string().optional(),
	res: int().gte(64).lte(1024).optional(),
	workspace_id: string().optional()
});
string();
object({
	filename: string(),
	subfolder: string().optional(),
	type: string().optional(),
	fullpath: string().optional(),
	format: string().optional(),
	frame_rate: int().optional(),
	workflow: string().optional(),
	timestamp: int().optional(),
	channel: string().optional(),
	res: int().gte(64).lte(1024).optional(),
	redirect: string().optional(),
	workspace_id: string().optional()
});
object({ folder_name: string() });
object({
	filename: string(),
	channel: string().optional(),
	res: int().gte(64).lte(1024).optional(),
	workspace_id: string().optional()
});
string();
record(string(), unknown());
object({ "X-Comfy-Project-ID": string().optional() });
object({
	limit: int().lte(100).optional().default(20),
	offset: int().optional().default(0),
	name: string().optional(),
	default_view: _enum(["workflow", "app"]).optional(),
	sort: _enum([
		"create_time",
		"update_time",
		"name"
	]).optional().default("create_time"),
	order: _enum(["asc", "desc"]).optional().default("desc")
});
object({ "X-Comfy-Project-ID": string().optional() });
object({ workflow_id: string() });
_void();
object({ workflow_id: string() });
object({ workflow_id: string() });
object({ workflow_id: string() });
/**
* Success
*/
var zGetWorkflowContentResponse = zWorkflowVersionContentResponse;
object({ "X-Comfy-Project-ID": string().optional() });
object({ workflow_id: string() });
object({ workflow_id: string() });
object({ workflow_id: string() });
object({ share_id: string() });
object({
	project_id: string().optional(),
	after: string().optional(),
	limit: int().gte(1).lte(100).optional().default(50)
});
object({ include_revoked: boolean().optional().default(false) });
object({ id: uuid() });
_void();
object({ inviteId: string() });
_void();
object({ inviteId: string() });
_void();
object({
	offset: int().gte(0).optional().default(0),
	limit: int().gte(1).lte(100).optional().default(20)
});
object({ user_id: string().min(1) });
object({ userId: string() });
_void();
object({ userId: string() });
object({ userId: string() });
object({ userId: string() });
object({ id: string() });
_void();
object({ id: string() });
object({ id: string() });
object({ id: string() });
_void();
object({ id: string() });
_void();
object({ id: string() });
object({ follow: _enum(["workspace"]).optional() });
_void();
object({ "X-Comfy-Project-ID": string().optional() });
object({ id: string() });
_void();
object({ "X-Comfy-Project-ID": string().optional() });
object({ id: string() });
object({ id: string() });
object({ started_deployment_id: array(string()).optional() });
object({
	id: string(),
	deployment_id: string()
});
object({
	id: string(),
	deployment_id: string()
});
object({
	id: string(),
	deployment_id: string(),
	blob_id: string()
});
object({
	id: string(),
	deployment_id: string(),
	blob_id: string()
});
object({
	id: string(),
	deployment_id: string()
});
object({
	id: string(),
	deployment_id: string()
});
object({
	id: string(),
	deployment_id: string(),
	model_id: string()
});
object({
	id: string(),
	deployment_id: string()
});
object({ id: string() });
object({ path: string() });
object({ file: string() });
string();
object({
	"X-Comfy-Replay-Support-Secret": string(),
	"X-Comfy-Workspace-ID": string(),
	"X-Comfy-Replay-Requester": string(),
	"X-Comfy-Replay-Reason": string()
});
object({ id: uuid() });
record(string(), unknown());
record(string(), array(array(string())));
string();
object({
	entries: array(object({
		m: string().optional(),
		t: number().optional()
	})).optional(),
	size: object({
		cols: int().optional(),
		rows: int().optional()
	}).optional()
});
object({
	clientId: string(),
	enabled: boolean()
});
object({ path: string() });
object({
	response_type: string().optional(),
	client_id: string().optional(),
	redirect_uri: string().optional(),
	scope: string().optional(),
	state: string().optional(),
	code_challenge: string().optional(),
	code_challenge_method: string().optional(),
	resource: string().optional(),
	oauth_request_id: string().optional()
});
object({
	csrf_token: string(),
	decision: _enum(["allow", "deny"]),
	oauth_request_id: uuid(),
	workspace_id: string()
});
object({
	client_id: string(),
	client_secret: string().optional(),
	token: string(),
	token_type_hint: string().optional()
});
object({
	client_id: string(),
	client_secret: string().optional(),
	code: string().optional(),
	code_verifier: string().optional(),
	grant_type: _enum(["authorization_code", "refresh_token"]),
	redirect_uri: string().optional(),
	refresh_token: string().optional(),
	scope: string().optional()
});
object({ path: string() });
object({
	filename: string(),
	channel: string().optional(),
	res: int().gte(64).lte(1024).optional(),
	workspace_id: string().optional()
});
string();
object({
	token: string().optional(),
	workspace_id: string().optional(),
	clientId: string().optional()
});
// packages/account-core/src/core/requestTimeout.ts
/** Joins the caller's signal with an abort after `timeoutMs`, if one is set. */
function timedSignal(signal, timeoutMs) {
	if (timeoutMs === void 0) return {
		signal,
		release: () => void 0
	};
	const controller = new AbortController();
	const timer = setTimeout(() => controller.abort(), timeoutMs);
	const onAbort = () => controller.abort(signal?.reason);
	if (signal?.aborted) onAbort();
	else signal?.addEventListener("abort", onAbort, { once: true });
	return {
		signal: controller.signal,
		release: () => {
			clearTimeout(timer);
			signal?.removeEventListener("abort", onAbort);
		}
	};
}
export { zBillingOpReceiptPlan as $, zPreviewPlanInfo as $t, zAgentSkill as A, zGetFeaturesResponse as At, zAssetInfo as B, zJobDeployment as Bt, zAgentPendingAskBase as C, zWebSessionUser as Cn, zDocUpdateData as Ct, zAgentRetainedAttachmentExtension as D, zWorkspaceDeploymentCpuServer as Dn, zGetBillingPlansResponse as Dt, zAgentReferenceAttachmentExtension as E, zWorkflowSidebarFileResponse as En, zGetBillingEventsResponse as Et, zAgentTurnAccepted as F, zGlobalSetting as Ft, zBillingBalanceResponse as G, zListSavedPaymentMethodsResponse as Gt, zAuthTypeNotAllowedError as H, zJobExecutionMetaEntry as Ht, zAgentTurnUsage as I, zHubProfile as It, zBillingCapabilityRolloutDefaults as J, zOAuthTokenError as Jt, zBillingCapabilities as K, zModelDownloadData as Kt, zAgentUsageStatusResponse as L, zInteractiveTopupRequest as Lt, zAgentThinkingEntry as M, zGetSessionResponse as Mt, zAgentThreadListResponse as N, zGetTaskResponse as Nt, zAgentRunApprovalContext as O, zWorkspaceWithRole as On, zGetEmbeddingsResponse as Ot, zAgentToolCallData as P, zGetWorkflowContentResponse as Pt, zBillingOpChargeReason as Q, zPostAssetsFromWorkflowResponse as Qt, zAgentViewableAttachmentExtension as R, zJobBudgetHold as Rt, zAgentPausedContext as S, zUploadImageResponse as Sn, zDocSubscribedData as St, zAgentReadableAttachmentExtension as T, zWorkflowResponse as Tn, zExchangeTokenResponse as Tt, zAutoReloadSettings as U, zJobsCancelResponse as Ut, zAssetUpdated as V, zJobEntry as Vt, zAutoTopUpMemberView as W, zListAssetsResponse as Wt, zBillingHandoffCreateResponse as X, zPaymentPortalResponse as Xt, zBillingCapabilityScope as Y, zOAuthTokenResponse as Yt, zBillingOpChargeBreakdown as Z, zPlanFeatureItem as Zt, zAgentMessage as _, zTaskResponse as _n, zDeploymentCompatibility as _t, zAgentAskConflict as a, zReleaseUnsupportedPacks as an, zCheckCloudCompatibilityResponse as at, zAgentModelSelectionSaved as b, zTopupPurchase as bn, zDiscoverSsoBody as bt, zAgentAttachmentRejected as c, zRetentionFlowResponse as cn, zCreateSessionResponse as ct, zAgentDeleteApprovalContext as d, zStartWorkspaceDeploymentResult as dn, zCreateTopupPurchaseRequest as dt, zPreviewSubscribeRequest as en, zBillingOpStatusResponse as et, zAgentError as f, zSubscribeRequest as fn, zCreateTopupRequest as ft, zAgentIdentity as g, zSubscriptionTier as gn, zDeployToCloudError as gt, zAgentGetDraftResponse as h, zSubscriptionPaymentRecovery as hn, zDeleteSessionResponse as ht, zAgentAnswerAccepted as i, zQueueInfo as in, zCancelSubscriptionResponse2 as it, zAgentSkillListResponse as j, zGetHubWorkflowResponse as jt, zAgentRunMode as k, zGetExtensionsResponse as kt, zAgentBuiltinSkillListResponse as l, zRevokeAllSessionsResponse as ln, zCreateTopupCheckoutRequest as lt, zAgentFeatures as m, zSubscriptionDiscount as mn, zCurrentWorkspaceResponse as mt, zAcceptedAutoTopUpSettings as n, zPromptErrorResponse as nn, zBudgetHeldJobsResumeResult as nt, zAgentAskKind as o, zResubscribeResponse as on, zCompleteModelUploadResponse as ot, zAgentExtensionChangedData as p, zSubscribeResponse as pn, zCreateTopupResponse as pt, zBillingCapabilitiesResponse as q, zOAuthConsentVerifiedClient as qt, zAgentAdmissionError as r, zPromptOutputsSkippedNodeError as rn, zCancelBillingOpResponse as rt, zAgentAskResolvedData as s, zRetentionAcceptance as sn, zCreateDeployBundleResponse as st, timedSignal as t, zPreviewSubscribeResponse as tn, zBillingStatusResponse as tt, zAgentCancelAccepted as u, zStartModelUploadResponse as un, zCreateTopupCheckoutResponse as ut, zAgentModelSelection as v, zToolCallSummary as vn, zDeploymentModel as vt, zAgentProbeableAttachmentExtension as w, zWorkflowListResponse as wn, zErrorResponse as wt, zAgentModelUnavailable as x, zTopupQuoteResponse as xn, zDiscoverSsoResponse as xt, zAgentModelSelectionDisabled as y, zTopUpPurchaseAmount as yn, zDeploymentModelList as yt, zAsset as z, zJobCancelResponse as zt };
