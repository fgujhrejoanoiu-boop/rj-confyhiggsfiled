import "./rolldown-runtime-BRpiWFbD.js";
import { D as union, E as tuple, O as unknown, S as object, T as string, _ as lazy, a as _enum, c as any, d as custom, i as ZodIssueCode, l as array, m as guid, o as _null, t as fromZodError, u as boolean, v as literal, w as record, x as number } from "./vendor-zod-D92eNrQO.js";
// packages/graph-model/src/uuid.ts
/** Special-case zero-UUID, consisting entirely of zeros. Used as a default value. */
var zeroUuid = "00000000-0000-0000-0000-000000000000";
// packages/graph-model/src/widgets.ts
var CONFIG = Symbol();
var GET_CONFIG = Symbol();
function isWidgetValue(value) {
	if (value == null) return true;
	if (typeof value === "string") return true;
	if (typeof value === "number") return true;
	if (typeof value === "boolean") return true;
	return typeof value === "object";
}
// packages/graph-model/src/linkId.ts
function toLinkId(value) {
	return value;
}
function parseLinkId(value) {
	const id = Number(value);
	return Number.isSafeInteger(id) && String(id) === value ? toLinkId(id) : void 0;
}
// packages/graph-model/src/rerouteId.ts
function toRerouteId(value) {
	return value;
}
// packages/graph-model/src/workflowSchema.ts
var zRendererType = _enum([
	"LG",
	"Vue",
	"Vue-corrected"
]);
var zNodeId = union([number().int(), string()]);
var zNodeInputName = string();
var zSlotIndex = union([number().int(), string().transform((val) => parseInt(val)).refine((val) => !isNaN(val), { message: "Invalid number" })]);
var zDataType = union([
	string(),
	array(string()),
	number()
]);
var zVector2 = union([object({
	0: number(),
	1: number()
}).passthrough().transform((v) => [v[0], v[1]]), tuple([number(), number()])]);
var zModelFile = object({
	name: string(),
	url: string().url(),
	hash: string().optional(),
	hash_type: string().optional(),
	directory: string()
});
/**
* A node's declared model entry. Only `name` is required - the shape a
* workflow must declare to pass validation is `zModelFile`, and a workflow
* that failed it still loads.
*/
var zDeclaredModelFile = object({
	name: string(),
	url: string().optional(),
	hash: string().optional(),
	hash_type: string().optional(),
	directory: string().optional()
});
var zGraphState = object({
	lastGroupId: number(),
	lastNodeId: number(),
	lastLinkId: number(),
	lastRerouteId: number()
}).passthrough();
var zComfyLink = tuple([
	number(),
	zNodeId,
	zSlotIndex,
	zNodeId,
	zSlotIndex,
	zDataType
]);
/** Extension to 0.4 schema (links as arrays): parent reroute ID */
var zComfyLinkExtension = object({
	id: number(),
	parentId: number()
}).passthrough();
var zLinkPresentationFields = {
	hidden: boolean().optional(),
	label: string().optional()
};
var zComfyLinkPresentation = object(zLinkPresentationFields).passthrough();
var zComfyLinkObject = object({
	id: number(),
	origin_id: zNodeId,
	origin_slot: zSlotIndex,
	target_id: zNodeId,
	target_slot: zSlotIndex,
	type: zDataType,
	parentId: number().optional(),
	...zLinkPresentationFields
}).passthrough();
var zReroute = object({
	id: number(),
	parentId: number().optional(),
	pos: zVector2,
	linkIds: array(number()).nullish(),
	floating: object({ slotType: _enum(["input", "output"]) }).optional()
}).passthrough();
var zNodeOutput = object({
	name: string(),
	type: zDataType,
	links: array(number()).nullable().optional(),
	slot_index: zSlotIndex.optional()
}).passthrough();
var zNodeInput = object({
	name: zNodeInputName,
	type: zDataType,
	link: number().nullable().optional(),
	slot_index: zSlotIndex.optional()
}).passthrough();
var zFlags = object({
	collapsed: boolean().optional(),
	pinned: boolean().optional(),
	allow_interaction: boolean().optional(),
	horizontal: boolean().optional(),
	skip_repeated_outputs: boolean().optional(),
	fullResolutionPreview: boolean().optional()
}).passthrough();
var repoLikeIdPattern = /^[a-zA-Z0-9](?:[a-zA-Z0-9._-]*[a-zA-Z0-9])?$/;
var githubUsernamePattern = /^(?!-)(?!.*--)[a-zA-Z0-9-]+(?<!-)$/;
var gitHashPattern = /^[0-9a-f]{4,40}$/i;
var semverPattern = /^(0|[1-9]\d*)\.(0|[1-9]\d*)\.(0|[1-9]\d*)(?:-([\da-z-]+(?:\.[\da-z-]+)*))?(?:\+([\da-z-]+(?:\.[\da-z-]+)*))?$/;
var zRepoLikeId = string().min(1).max(100).regex(repoLikeIdPattern, { message: "ID can only contain ASCII letters, digits, '_', '-', and '.'" }).refine((id) => !/^[_\-.]|[_\-.]$/.test(id), { message: "ID must not start or end with '_', '-', or '.'" });
var zCnrId = zRepoLikeId;
var zGithubRepoName = zRepoLikeId;
var zGithubUsername = string().min(1).max(39).regex(githubUsernamePattern, "Invalid GitHub username/org");
var zAuxId = string().regex(/^[^/]+\/[^/]+$/, "Invalid format. Must be 'github-user/repo-name'").transform((id) => id.split("/")).refine(([username, repo]) => zGithubUsername.safeParse(username).success && zGithubRepoName.safeParse(repo).success, "Invalid aux_id: Must be valid 'github-username/github-repo-name'").transform(([username, repo]) => `${username}/${repo}`);
var zGitHash = string().superRefine((val, ctx) => {
	if (!gitHashPattern.test(val)) ctx.addIssue({
		code: ZodIssueCode.custom,
		message: `Node pack version has invalid Git commit hash: "${val}"`
	});
});
var zSemVer = string().superRefine((val, ctx) => {
	if (!semverPattern.test(val)) ctx.addIssue({
		code: ZodIssueCode.custom,
		message: `Node pack version has invalid semantic version: "${val}"`
	});
});
var zVersion = union([string().transform((ver) => ver.replace(/^v/, "")).pipe(union([zSemVer, zGitHash])), literal("unknown")]);
var zNodeProperty = union([
	string(),
	number(),
	boolean(),
	_null(),
	record(string(), unknown()),
	array(unknown())
]);
var zProperties = object({
	["Node name for S&R"]: string().optional(),
	cnr_id: zCnrId.optional(),
	aux_id: zAuxId.optional(),
	ver: zVersion.optional(),
	models: array(zModelFile).optional()
}).catchall(zNodeProperty.optional());
var zWidgetValue = custom(isWidgetValue);
var zWidgetValues = union([array(zWidgetValue), record(string(), zWidgetValue)]);
var MAX_CLIPBOARD_WIDGET_VALUES = 1e4;
function hasSupportedClipboardWidgetValuesLength(values) {
	if (!values || Array.isArray(values)) return true;
	return typeof values.length !== "number" || values.length <= MAX_CLIPBOARD_WIDGET_VALUES;
}
function isArrayLikeLength(value) {
	return typeof value === "number" && Number.isSafeInteger(value) && value >= 0;
}
function normalizeClipboardWidgetValues(values) {
	if (!values || Array.isArray(values)) return values;
	const length = values.length;
	if (!isArrayLikeLength(length)) return [];
	const normalized = [];
	normalized.length = length;
	for (const [key, value] of Object.entries(values)) {
		const index = Number(key);
		if (Number.isInteger(index) && index >= 0 && index < length) normalized[index] = value;
	}
	return normalized;
}
function normalizeClipboardNodeWidgets(node) {
	const values = node.widgets_values;
	if (values && !Array.isArray(values) && typeof values.length !== "number") return {
		...node,
		widgets_values: values,
		widgets_values_named: { ...values }
	};
	return {
		...node,
		widgets_values: normalizeClipboardWidgetValues(values)
	};
}
var zComfyNode = object({
	id: zNodeId,
	type: string(),
	pos: zVector2,
	size: zVector2,
	flags: zFlags,
	order: number(),
	mode: number(),
	inputs: array(zNodeInput).optional(),
	outputs: array(zNodeOutput).optional(),
	properties: zProperties,
	widgets_values: zWidgetValues.optional(),
	color: string().optional(),
	bgcolor: string().optional()
}).passthrough();
var zSubgraphIO = zNodeInput.extend({
	/** Slot ID (internal; never changes once instantiated). */
	id: guid(),
	/** The data type this slot uses. Unlike nodes, this does not support legacy numeric types. */
	type: string(),
	/** Links connected to this slot, or `undefined` if not connected. An output slot should only ever have one link. */
	linkIds: array(number()).optional()
});
var zSubgraphInstance = object({
	id: zNodeId,
	type: guid(),
	pos: zVector2,
	size: zVector2,
	flags: zFlags,
	order: number(),
	mode: number(),
	inputs: array(zSubgraphIO).optional(),
	outputs: array(zSubgraphIO).optional(),
	widgets_values: zWidgetValues.optional(),
	color: string().optional(),
	bgcolor: string().optional()
}).passthrough();
var zGroup = object({
	id: number().optional(),
	title: string(),
	bounding: tuple([
		number(),
		number(),
		number(),
		number()
	]),
	color: string().optional(),
	font_size: number().optional(),
	locked: boolean().optional()
}).passthrough();
var zDS = object({
	scale: number(),
	offset: zVector2
}).passthrough();
var zConfig = object({
	links_ontop: boolean().optional(),
	align_to_grid: boolean().optional()
}).passthrough();
var zExtra = object({
	ds: zDS.optional(),
	frontendVersion: string().optional(),
	linkExtensions: array(zComfyLinkExtension).optional(),
	linkPresentation: record(string().refine((value) => parseLinkId(value) !== void 0, { message: "Expected a canonical integer link ID" }), zComfyLinkPresentation).optional(),
	reroutes: array(zReroute).optional(),
	workflowRendererVersion: zRendererType.optional(),
	BlueprintDescription: string().optional(),
	BlueprintSearchAliases: array(string()).optional(),
	linearMode: boolean().optional(),
	linearData: object({
		inputs: array(union([tuple([
			zNodeId,
			string(),
			object({ height: number().optional() }).passthrough()
		]), tuple([zNodeId, string()])])).optional(),
		outputs: array(zNodeId).optional()
	}).optional()
}).passthrough();
var zGraphDefinitions = object({ subgraphs: lazy(() => array(zSubgraphDefinition)) });
var zBaseExportableGraph = object({
	/** Unique graph ID.  Automatically generated if not provided. */
	id: guid().optional(),
	revision: number().optional(),
	config: zConfig.optional().nullable(),
	/** Details of the appearance and location of subgraphs shown in this graph. Similar to */
	subgraphs: array(zSubgraphInstance).optional()
});
/** Schema version 0.4 */
var zComfyWorkflow = zBaseExportableGraph.extend({
	id: guid().optional(),
	revision: number().optional(),
	last_node_id: zNodeId,
	last_link_id: number(),
	nodes: array(zComfyNode),
	links: array(zComfyLink),
	floatingLinks: array(zComfyLinkObject).optional(),
	groups: array(zGroup).optional(),
	config: zConfig.optional().nullable(),
	extra: zExtra.optional().nullable(),
	version: number(),
	models: array(zModelFile).optional(),
	definitions: zGraphDefinitions.optional()
}).passthrough();
/** Schema version 1 */
var zComfyWorkflow1 = zBaseExportableGraph.extend({
	id: guid().optional(),
	revision: number().optional(),
	version: literal(1),
	config: zConfig.optional().nullable(),
	state: zGraphState,
	groups: array(zGroup).optional(),
	nodes: array(zComfyNode),
	links: array(zComfyLinkObject).optional(),
	floatingLinks: array(zComfyLinkObject).optional(),
	reroutes: array(zReroute).optional(),
	extra: zExtra.optional().nullable(),
	models: array(zModelFile).optional(),
	definitions: object({ subgraphs: lazy(() => array(zSubgraphDefinition)) }).optional()
}).passthrough();
var zExportedSubgraphIONode = object({
	id: zNodeId,
	bounding: tuple([
		number(),
		number(),
		number(),
		number()
	]),
	pinned: boolean().optional()
});
var zExposedWidget = object({
	id: string(),
	name: string()
});
/** A subgraph definition `worfklow.definitions.subgraphs` */
var zSubgraphDefinition = zComfyWorkflow1.extend({
	/** Unique graph ID.  Automatically generated if not provided. */
	id: guid(),
	revision: number(),
	name: string(),
	/** Optional description shown as tooltip when hovering over the subgraph node. */
	description: string().optional(),
	category: string().optional(),
	essentials_category: string().optional(),
	inputNode: zExportedSubgraphIONode,
	outputNode: zExportedSubgraphIONode,
	/** Ordered list of inputs to the subgraph itself. Similar to a reroute, with the input side in the graph, and the output side in the subgraph. */
	inputs: array(zSubgraphIO).optional(),
	/** Ordered list of outputs from the subgraph itself. Similar to a reroute, with the input side in the subgraph, and the output side in the graph. */
	outputs: array(zSubgraphIO).optional(),
	/** A list of node widgets displayed in the parent graph, on the subgraph object. */
	widgets: array(zExposedWidget).optional(),
	definitions: object({ subgraphs: lazy(() => zSubgraphDefinition.array()) }).optional()
}).passthrough();
var zRecord = object({}).passthrough();
/**
* The structure `LGraph.createSubgraphs` traverses without checking. A
* document-minted definition may omit every other field.
*/
var zSparseSubgraphDefinition = object({
	id: guid(),
	inputs: array(zSubgraphIO.pick({
		name: true,
		linkIds: true
	}).passthrough()).optional(),
	nodes: array(object({ inputs: array(zRecord).optional() }).passthrough()).optional(),
	links: array(zRecord).optional(),
	get definitions() {
		return object({ subgraphs: array(zSparseSubgraphDefinition).optional() }).passthrough().optional();
	}
}).passthrough();
var zClipboardNode = zComfyNode.extend({ properties: record(string(), zNodeProperty.optional()).default({}) }).refine((node) => hasSupportedClipboardWidgetValuesLength(node.widgets_values), {
	path: ["widgets_values"],
	message: "Clipboard widget values length is too large"
}).transform(normalizeClipboardNodeWidgets);
var zClipboardSubgraphInstance = zSubgraphInstance.refine((node) => hasSupportedClipboardWidgetValuesLength(node.widgets_values), {
	path: ["widgets_values"],
	message: "Clipboard widget values length is too large"
}).transform(normalizeClipboardNodeWidgets);
var zClipboardGroup = zGroup.transform((group) => ({
	...group,
	id: group.id ?? -1
}));
var zClipboardReroute = zReroute.transform((reroute) => ({
	...reroute,
	linkIds: reroute.linkIds ?? []
}));
var zClipboardSubgraphDefinition = zSubgraphDefinition.extend({
	groups: array(zClipboardGroup).optional(),
	nodes: array(zClipboardNode),
	reroutes: array(zClipboardReroute).optional(),
	subgraphs: array(zClipboardSubgraphInstance).optional(),
	definitions: object({ subgraphs: lazy(() => array(zClipboardSubgraphDefinition)) }).optional()
}).transform(({ config, extra, ...subgraph }) => {
	const normalizedExtra = extra ? {
		...extra,
		reroutes: extra.reroutes?.map((reroute) => ({
			...reroute,
			linkIds: reroute.linkIds ?? []
		})),
		linkExtensions: extra.linkExtensions?.map((link) => ({
			...link,
			id: toLinkId(link.id),
			parentId: toRerouteId(link.parentId)
		}))
	} : void 0;
	return {
		...subgraph,
		config: config ?? void 0,
		extra: normalizedExtra
	};
});
var zClipboardItems = object({
	nodes: array(zClipboardNode).optional(),
	groups: array(zClipboardGroup).optional(),
	reroutes: array(zClipboardReroute).optional(),
	links: array(zComfyLinkObject).optional(),
	subgraphs: array(zClipboardSubgraphDefinition).optional()
}).refine((items) => items.nodes !== void 0 || items.groups !== void 0 || items.reroutes !== void 0 || items.links !== void 0 || items.subgraphs !== void 0);
/**
* The minimum a node must carry for `LGraph.configure` to instantiate it:
* it calls `LiteGraph.createNode(type)` and assigns `id`.
*/
var zLegacyLoadableNode = object({
	id: zNodeId,
	type: string()
}).passthrough();
var zLegacyLoadableWorkflow = object({
	version: number(),
	nodes: array(zLegacyLoadableNode),
	links: array(unknown()).optional(),
	last_node_id: zNodeId.optional(),
	last_link_id: number().optional()
}).passthrough();
var zWorkflowVersion = object({ version: number() });
async function validateComfyWorkflow(data, onError = console.warn) {
	const versionResult = zWorkflowVersion.safeParse(data);
	let result;
	if (!versionResult.success) {
		onError(`Workflow does not contain a valid version.  Zod error:\n${fromZodError(versionResult.error)}`);
		return null;
	} else if (versionResult.data.version === 1) result = await zComfyWorkflow1.safeParseAsync(data);
	else result = await zComfyWorkflow.safeParseAsync(data);
	if (result.success) return result.data;
	onError(`Invalid workflow against zod schema:\n${fromZodError(result.error)}`);
	return null;
}
/**
* API format workflow for direct API usage.
*/
var zNodeInputValue = union([any(), tuple([zNodeId, zSlotIndex])]);
var zNodePackMetadata = zProperties.pick({
	cnr_id: true,
	aux_id: true,
	ver: true
}).strip();
var zNodeData = object({
	inputs: record(zNodeInputName, zNodeInputValue),
	class_type: string(),
	_meta: zNodePackMetadata.extend({ title: string() }).optional()
});
var zComfyApiWorkflow = record(zNodeId, zNodeData);
export { isWidgetValue as _, zDeclaredModelFile as a, zModelFile as c, zSparseSubgraphDefinition as d, toRerouteId as f, GET_CONFIG as g, CONFIG as h, zComfyNode as i, zNodeId as l, toLinkId as m, zClipboardItems as n, zGroup as o, parseLinkId as p, zComfyApiWorkflow as r, zLegacyLoadableWorkflow as s, validateComfyWorkflow as t, zNodePackMetadata as u, zeroUuid as v };
