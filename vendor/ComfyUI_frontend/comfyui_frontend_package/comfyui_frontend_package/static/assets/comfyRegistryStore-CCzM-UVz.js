import { a as __toESM } from "./rolldown-runtime-BRpiWFbD.js";
import { It as partition } from "./workflowService-D_zplbSg.js";
import { Lt as ref, X as inject, d as defineStore } from "./vendor-vue-core-xxWoVcO6.js";
import { r as axios } from "./vendor-axios-P5YX29hy.js";
import { D as paramsToCacheKey } from "./formatUtil-CVVfOH6u.js";
import { N as isAbortError } from "./graphTraversalUtil-DQ0GPUCP.js";
import { t as require_quick_lru } from "./quick-lru-YztcFUna.js";
// src/platform/workflowErrors/askAgentPort.ts
var AskAgentPortKey = Symbol("askAgentPort");
var NO_AGENT = {
	canAskAgent: ref(false),
	askAgentAboutIssues: () => Promise.resolve()
};
function useAskAgentPort() {
	return inject(AskAgentPortKey, NO_AGENT);
}
// src/services/comfyRegistryService.ts
var import_quick_lru = /* @__PURE__ */ __toESM(require_quick_lru(), 1);
var registryApiClient = axios.create({
	baseURL: "https://api.comfy.org",
	headers: { "Content-Type": "application/json" },
	paramsSerializer: { indexes: null }
});
/**
* Service for interacting with the Comfy Registry API
*/
var useComfyRegistryService = () => {
	const isLoading = ref(false);
	const error = ref(null);
	const handleApiError = (err, context, routeSpecificErrors) => {
		if (!axios.isAxiosError(err)) return err instanceof Error ? `${context}: ${err.message}` : `${context}: Unknown error occurred`;
		const axiosError = err;
		if (axiosError.response) {
			const { status, data } = axiosError.response;
			if (routeSpecificErrors && routeSpecificErrors[status]) return routeSpecificErrors[status];
			switch (status) {
				case 400: return `Bad request: ${data.message || "Invalid input"}`;
				case 401: return "Unauthorized: Authentication required";
				case 403: return `Forbidden: ${data.message || "Access denied"}`;
				case 404: return `Not found: ${data.message || "Resource not found"}`;
				case 409: return `Conflict: ${data.message || "Resource conflict"}`;
				case 500: return `Server error: ${data.message || "Internal server error"}`;
				default: return `${context}: ${data.message || axiosError.message}`;
			}
		}
		return `${context}: ${axiosError.message}`;
	};
	/**
	* Execute an API request with error and loading state handling
	* @param apiCall - Function that returns a promise with the API call
	* @param errorContext - Context description for error messages
	* @param routeSpecificErrors - Optional map of status codes to custom error messages
	* @returns Promise with the API response data or null if the request failed
	*/
	const executeApiRequest = async (apiCall, errorContext, routeSpecificErrors) => {
		isLoading.value = true;
		error.value = null;
		try {
			return (await apiCall()).data;
		} catch (err) {
			if (isAbortError(err)) return null;
			error.value = handleApiError(err, errorContext, routeSpecificErrors);
			return null;
		} finally {
			isLoading.value = false;
		}
	};
	/**
	* Get the Comfy Node definitions in a specific version of a node pack
	* @param packId - The ID of the node pack
	* @param versionId - The version of the node pack
	* @returns The node definitions or null if not found or an error occurred
	*/
	const getNodeDefs = async (params, signal) => {
		const { packId, version: versionId, ...queryParams } = params;
		if (!packId || !versionId) return null;
		const endpoint = `/nodes/${packId}/versions/${versionId}/comfy-nodes`;
		return executeApiRequest(() => registryApiClient.get(endpoint, {
			params: queryParams,
			signal
		}), "Failed to get node definitions", {
			403: "This pack has been banned and its definition is not available",
			404: "The requested node, version, or comfy node does not exist"
		});
	};
	/**
	* Get a paginated list of packs matching specific criteria.
	* Search packs using `search` param. Search individual nodes using `comfy_node_search` param.
	*/
	const search = async (params, signal) => {
		const endpoint = "/nodes/search";
		return executeApiRequest(() => registryApiClient.get(endpoint, {
			params,
			signal
		}), "Failed to perform search");
	};
	/**
	* Get publisher information
	*/
	const getPublisherById = async (publisherId, signal) => {
		const endpoint = `/publishers/${publisherId}`;
		const errorContext = "Failed to get publisher";
		const routeSpecificErrors = { 404: `Publisher not found: The publisher with ID ${publisherId} does not exist` };
		return executeApiRequest(() => registryApiClient.get(endpoint, { signal }), errorContext, routeSpecificErrors);
	};
	/**
	* List all packs associated with a specific publisher
	*/
	const listPacksForPublisher = async (publisherId, includeBanned, signal) => {
		const params = includeBanned ? { include_banned: true } : void 0;
		const endpoint = `/publishers/${publisherId}/nodes`;
		const errorContext = "Failed to list packs for publisher";
		const routeSpecificErrors = {
			400: "Bad request: Invalid input data",
			404: `Publisher not found: The publisher with ID ${publisherId} does not exist`
		};
		return executeApiRequest(() => registryApiClient.get(endpoint, {
			params,
			signal
		}), errorContext, routeSpecificErrors);
	};
	/**
	* Add a review for a pack
	*/
	const postPackReview = async (packId, star, signal) => {
		const endpoint = `/nodes/${packId}/reviews`;
		const params = { star };
		const errorContext = "Failed to add review";
		const routeSpecificErrors = {
			400: "Bad request: Invalid review",
			404: `Pack not found: Pack with ID ${packId} does not exist`
		};
		return executeApiRequest(() => registryApiClient.post(endpoint, null, {
			params,
			signal
		}), errorContext, routeSpecificErrors);
	};
	/**
	* Get a paginated list of all packs on the registry
	*/
	const listAllPacks = async (params, signal) => {
		const endpoint = "/nodes";
		return executeApiRequest(() => registryApiClient.get(endpoint, {
			params,
			signal
		}), "Failed to list packs");
	};
	/**
	* Get a list of all pack versions
	*/
	const getPackVersions = async (packId, params, signal) => {
		const endpoint = `/nodes/${packId}/versions`;
		const errorContext = "Failed to get pack versions";
		const routeSpecificErrors = {
			403: "This pack has been banned and its versions are not available",
			404: `Pack not found: Pack with ID ${packId} does not exist`
		};
		return executeApiRequest(() => registryApiClient.get(endpoint, {
			params,
			signal
		}), errorContext, routeSpecificErrors);
	};
	/**
	* Get a specific pack by ID and version
	*/
	const getPackByVersion = async (packId, versionId, signal) => {
		const endpoint = `/nodes/${packId}/versions/${versionId}`;
		const errorContext = "Failed to get pack version";
		const routeSpecificErrors = {
			403: "This pack has been banned and its versions are not available",
			404: `Pack not found: Pack with ID ${packId} does not exist`
		};
		return executeApiRequest(() => registryApiClient.get(endpoint, { signal }), errorContext, routeSpecificErrors);
	};
	/**
	* Get a specific pack by ID
	*/
	const getPackById = async (packId, signal) => {
		const endpoint = `/nodes/${packId}`;
		const errorContext = "Failed to get pack";
		const routeSpecificErrors = { 404: `Pack not found: The pack with ID ${packId} does not exist` };
		return executeApiRequest(() => registryApiClient.get(endpoint, { signal }), errorContext, routeSpecificErrors);
	};
	/**
	* Get the node pack that contains a specific ComfyUI node by its name.
	* This method queries the registry to find which pack provides the given node.
	*
	* When multiple packs contain a node with the same name, the API returns the best match based on:
	* 1. Preemption match - If the node name matches any in the pack's preempted_comfy_node_names array
	* 2. Search ranking - Lower search_ranking values are preferred
	* 3. Total installs - Higher installation counts are preferred as a tiebreaker
	*
	* @param nodeName - The name of the ComfyUI node (e.g., 'KSampler', 'CLIPTextEncode')
	* @param signal - Optional AbortSignal for request cancellation
	* @returns The node pack containing the specified node, or null if not found or on error
	*
	* @example
	* ```typescript
	* const pack = await inferPackFromNodeName('KSampler')
	* if (pack) {
	*   console.log(`Node found in pack: ${pack.name}`)
	* }
	* ```
	*/
	const inferPackFromNodeName = async (nodeName, signal) => {
		if (!nodeName || nodeName === "undefined") return null;
		const endpoint = `/comfy-nodes/${nodeName}/node`;
		const errorContext = "Failed to infer pack from comfy node name";
		const routeSpecificErrors = { 404: `Comfy node not found: The node with name ${nodeName} does not exist in the registry` };
		return executeApiRequest(() => registryApiClient.get(endpoint, { signal }), errorContext, routeSpecificErrors);
	};
	/**
	* Get multiple pack versions in a single bulk request.
	* This is more efficient than making individual requests for each pack version.
	*
	* @param nodeVersions - Array of node ID and version pairs to retrieve
	* @param signal - Optional AbortSignal for request cancellation
	* @returns Bulk response containing the requested node versions or null on error
	*
	* @example
	* ```typescript
	* const versions = await getBulkNodeVersions([
	*   { node_id: 'ComfyUI-Manager', version: '1.0.0' },
	*   { node_id: 'ComfyUI-Impact-Pack', version: '2.0.0' }
	* ])
	* if (versions) {
	*   versions.node_versions.forEach(result => {
	*     if (result.status === 'success' && result.node_version) {
	*       console.log(`Retrieved ${result.identifier.node_id}@${result.identifier.version}`)
	*     }
	*   })
	* }
	* ```
	*/
	const getBulkNodeVersions = async (nodeVersions, signal) => {
		const endpoint = "/bulk/nodes/versions";
		const errorContext = "Failed to get bulk node versions";
		const routeSpecificErrors = { 400: "Bad request: Invalid node version identifiers provided" };
		const requestBody = { node_versions: nodeVersions };
		return executeApiRequest(() => registryApiClient.post(endpoint, requestBody, { signal }), errorContext, routeSpecificErrors);
	};
	return {
		isLoading,
		error,
		listAllPacks,
		search,
		getPackById,
		getPackVersions,
		getPackByVersion,
		getPublisherById,
		listPacksForPublisher,
		getNodeDefs,
		postPackReview,
		inferPackFromNodeName,
		getBulkNodeVersions
	};
};
// src/composables/useCachedRequest.ts
var DEFAULT_MAX_SIZE = 50;
/**
* Composable that wraps a function with memoization, request deduplication, and abort handling.
*/
function useCachedRequest(requestFunction, options = {}) {
	const { maxSize = DEFAULT_MAX_SIZE, cacheKeyFn = paramsToCacheKey } = options;
	const cache = new import_quick_lru.default({ maxSize });
	const pendingRequests = /* @__PURE__ */ new Map();
	const abortControllers = /* @__PURE__ */ new Map();
	const executeAndCacheCall = async (params, cacheKey) => {
		try {
			const controller = new AbortController();
			abortControllers.set(cacheKey, controller);
			const responsePromise = requestFunction(params, controller.signal);
			pendingRequests.set(cacheKey, responsePromise);
			const result = await responsePromise;
			cache.set(cacheKey, result);
			return result;
		} catch {
			cache.set(cacheKey, null);
			return null;
		} finally {
			pendingRequests.delete(cacheKey);
			abortControllers.delete(cacheKey);
		}
	};
	const handlePendingRequest = async (pendingRequest) => {
		try {
			return await pendingRequest;
		} catch (err) {
			console.error("Error in pending request:", err);
			return null;
		}
	};
	const abortAllRequests = () => {
		for (const controller of abortControllers.values()) controller.abort();
	};
	const cancel = () => {
		abortAllRequests();
		abortControllers.clear();
		pendingRequests.clear();
	};
	const call = async (params) => {
		const cacheKey = cacheKeyFn(params);
		const cachedResult = cache.get(cacheKey);
		if (cachedResult !== void 0) return cachedResult;
		const pendingRequest = pendingRequests.get(cacheKey);
		if (pendingRequest) return handlePendingRequest(pendingRequest);
		return executeAndCacheCall(params, cacheKey);
	};
	return {
		call,
		cancel,
		clear: () => cache.clear(),
		evict: (params) => {
			cache.delete(cacheKeyFn(params));
		}
	};
}
// src/stores/comfyRegistryStore.ts
var PACK_LIST_CACHE_SIZE = 20;
var PACK_BY_ID_CACHE_SIZE = 64;
var isNodePack = (pack) => {
	return pack !== void 0 && "id" in pack;
};
/**
* Store for managing remote custom nodes
*/
var useComfyRegistryStore = defineStore("comfyRegistry", () => {
	const registryService = useComfyRegistryService();
	let getPacksByIdController = null;
	const getPacksByIdCache = new import_quick_lru.default({ maxSize: PACK_BY_ID_CACHE_SIZE });
	/**
	* Get a list of all node packs from the registry
	*/
	const listAllPacks = useCachedRequest(registryService.listAllPacks, { maxSize: PACK_LIST_CACHE_SIZE });
	/**
	* Get a pack by its ID from the registry
	*/
	const getPackById = useCachedRequest(async (params) => {
		if (!params) return null;
		return registryService.getPackById(params);
	}, { maxSize: PACK_BY_ID_CACHE_SIZE });
	/**
	* Get a list of packs by their IDs from the registry
	*/
	const getPacksByIds = async (ids) => {
		const [cachedPacksIds, uncachedPacksIds] = partition(ids, (id) => getPacksByIdCache.has(id));
		const resolvedPacks = cachedPacksIds.map((id) => getPacksByIdCache.get(id)).filter(isNodePack);
		if (uncachedPacksIds.length) {
			getPacksByIdController = new AbortController();
			const { nodes = [] } = await registryService.listAllPacks({ node_id: uncachedPacksIds.filter((id) => id !== void 0) }, getPacksByIdController.signal) ?? {};
			nodes.forEach((pack) => {
				if (pack.id) {
					getPacksByIdCache.set(pack.id, pack);
					resolvedPacks.push(pack);
				}
			});
		}
		return resolvedPacks;
	};
	/**
	* Get the node definitions for a pack
	*/
	const getNodeDefs = useCachedRequest(registryService.getNodeDefs, { maxSize: PACK_BY_ID_CACHE_SIZE });
	/**
	* Search for packs by pack name or node names
	*/
	const search = useCachedRequest(registryService.search, { maxSize: PACK_LIST_CACHE_SIZE });
	/**
	* Get the node pack that contains a specific ComfyUI node by its name.
	* Results are cached to avoid redundant API calls.
	*
	* @see {@link useComfyRegistryService.inferPackFromNodeName} for details on the ranking algorithm
	*/
	const inferPackFromNodeName = useCachedRequest(registryService.inferPackFromNodeName, { maxSize: PACK_BY_ID_CACHE_SIZE });
	/**
	* Clear all cached data
	*/
	const clearCache = () => {
		getNodeDefs.clear();
		listAllPacks.clear();
		getPackById.clear();
		inferPackFromNodeName.clear();
	};
	/**
	* Cancel all any in-flight requests.
	*/
	const cancelRequests = () => {
		getNodeDefs.cancel();
		listAllPacks.cancel();
		getPackById.cancel();
		inferPackFromNodeName.cancel();
		getPacksByIdController?.abort();
	};
	return {
		listAllPacks,
		getPackById,
		getPacksByIds: {
			call: getPacksByIds,
			cancel: () => getPacksByIdController?.abort()
		},
		getNodeDefs,
		search,
		inferPackFromNodeName,
		clearCache,
		cancelRequests,
		isLoading: registryService.isLoading,
		error: registryService.error
	};
});
export { useAskAgentPort as a, AskAgentPortKey as i, useCachedRequest as n, useComfyRegistryService as r, useComfyRegistryStore as t };
