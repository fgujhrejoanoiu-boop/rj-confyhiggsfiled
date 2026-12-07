import "./rolldown-runtime-BRpiWFbD.js";
import { _ as TOOLKIT_NODES, i as useNodeDefStore, u as NodeSourceType } from "./nodeDefStore-Co79OQLa.js";
import { t as useWorkflowStore } from "./workflowStore-m2IvrHtU.js";
import { Bt as shallowRef, Lt as ref, P as computed, St as watch, d as defineStore } from "./vendor-vue-core-xxWoVcO6.js";
import { l as st, n as i18n } from "./i18n-OvyeX6hR.js";
import { D as union, S as object, T as string, w as record, x as number } from "./vendor-zod-D92eNrQO.js";
import { n as api } from "./api-DTnuz4nY.js";
import { n as getCategoryIcon, t as generateCategoryId } from "./categoryUtil-B9JWGVEW.js";
import { E as normalizeI18nKey } from "./formatUtil-CVVfOH6u.js";
import { n as useApp } from "./appInstance-r1LPhlrK.js";
import { O as reduceAllNodes } from "./graphTraversalUtil-DQ0GPUCP.js";
// packages/api-client/src/templateSchema.ts
var zLogoIndex = record(string(), string());
var zTemplateInput = object({
	nodeId: union([number(), string()]),
	nodeType: string(),
	file: string(),
	mediaType: string(),
	sourceRevision: string().regex(/^[a-f0-9]{40}$/).optional().catch(void 0)
});
// src/platform/workflow/templates/repositories/workflowTemplatesStore.ts
var useWorkflowTemplatesStore = defineStore("workflowTemplates", () => {
	const activeTemplateLoad = shallowRef(null);
	const loadingTemplateId = computed(() => activeTemplateLoad.value?.id ?? null);
	function startTemplateLoad(id) {
		if (activeTemplateLoad.value?.phase === "loading") return;
		activeTemplateLoad.value?.controller.abort();
		const controller = new AbortController();
		activeTemplateLoad.value = {
			id,
			controller,
			phase: "preparing"
		};
		return controller;
	}
	function startTemplateGraphLoad(controller) {
		const load = activeTemplateLoad.value;
		if (load?.controller !== controller) return false;
		activeTemplateLoad.value = {
			...load,
			phase: "loading"
		};
		return true;
	}
	function finishTemplateLoad(controller) {
		if (activeTemplateLoad.value?.controller === controller) activeTemplateLoad.value = null;
	}
	function cancelTemplateLoad(controller) {
		const load = activeTemplateLoad.value;
		if (load?.controller !== controller || load?.phase !== "preparing") return;
		load.controller.abort();
		activeTemplateLoad.value = null;
	}
	const customTemplates = shallowRef({});
	const coreTemplates = shallowRef([]);
	const englishTemplates = shallowRef([]);
	const logoIndex = shallowRef({});
	const isLoaded = ref(false);
	const knownTemplateNames = ref(/* @__PURE__ */ new Set());
	const getTemplateByName = (name) => {
		return enhancedTemplates.value.find((template) => template.name === name);
	};
	const categoryFilters = ref(/* @__PURE__ */ new Map());
	/**
	* Add localization fields to a template.
	*/
	const addLocalizedFieldsToTemplate = (template, categoryTitle) => ({
		...template,
		localizedTitle: st(`templateWorkflows.template.${normalizeI18nKey(categoryTitle)}.${normalizeI18nKey(template.name)}`, template.title ?? template.name),
		localizedDescription: st(`templateWorkflows.templateDescription.${normalizeI18nKey(categoryTitle)}.${normalizeI18nKey(template.name)}`, template.description)
	});
	/**
	* Add localization fields to all templates in a list of templates.
	*/
	const localizeTemplateList = (templates, categoryTitle) => templates.map((template) => addLocalizedFieldsToTemplate(template, categoryTitle));
	/**
	* Add localization fields to a template category and all its constituent templates.
	*/
	const localizeTemplateCategory = (templateCategory) => ({
		...templateCategory,
		localizedTitle: st(`templateWorkflows.category.${normalizeI18nKey(templateCategory.title)}`, templateCategory.title),
		templates: localizeTemplateList(templateCategory.templates, templateCategory.title)
	});
	const createAllCategory = () => {
		const coreTemplatesWithSourceModule = coreTemplates.value.flatMap((category) => category.templates.map((template) => {
			return {
				...addLocalizedFieldsToTemplate(template, category.title),
				sourceModule: category.moduleName
			};
		}));
		const customTemplatesWithSourceModule = Object.entries(customTemplates.value).flatMap(([moduleName, templates]) => templates.map((name) => ({
			name,
			mediaType: "image",
			mediaSubtype: "jpg",
			description: name,
			sourceModule: moduleName
		})));
		return {
			moduleName: "all",
			title: "All",
			localizedTitle: st("templateWorkflows.category.All", "All Templates"),
			templates: [...coreTemplatesWithSourceModule, ...customTemplatesWithSourceModule]
		};
	};
	/**
	* Original grouped templates for backward compatibility
	*/
	const groupedTemplates = computed(() => {
		const allTemplates = [...coreTemplates.value.map(localizeTemplateCategory), ...Object.entries(customTemplates.value).map(([moduleName, templates]) => ({
			moduleName,
			title: moduleName,
			localizedTitle: st(`templateWorkflows.category.${normalizeI18nKey(moduleName)}`, moduleName),
			templates: templates.map((name) => ({
				name,
				mediaType: "image",
				mediaSubtype: "jpg",
				description: name
			}))
		}))];
		return [{
			label: st("templateWorkflows.category.ComfyUI Examples", "ComfyUI Examples"),
			modules: [createAllCategory(), ...allTemplates.filter((t) => t.moduleName === "default")]
		}, ...Object.keys(customTemplates.value).length > 0 ? [{
			label: st("templateWorkflows.category.Custom Nodes", "Custom Nodes"),
			modules: allTemplates.filter((t) => t.moduleName !== "default")
		}] : []];
	});
	/**
	* Enhanced templates with proper categorization for filtering
	*/
	const enhancedTemplates = computed(() => {
		const allTemplates = [];
		coreTemplates.value.forEach((category) => {
			category.templates.forEach((template) => {
				const enhancedTemplate = {
					...template,
					sourceModule: category.moduleName,
					category: category.title,
					categoryType: category.type,
					categoryGroup: category.category,
					isEssential: category.isEssential,
					isPartnerNode: template.openSource === false,
					searchableText: [
						template.title || template.name,
						template.description || "",
						category.title,
						...template.tags || [],
						...template.models || []
					].join(" ")
				};
				allTemplates.push(enhancedTemplate);
			});
		});
		Object.entries(customTemplates.value).forEach(([moduleName, templates]) => {
			templates.forEach((name) => {
				const enhancedTemplate = {
					name,
					title: name,
					description: name,
					mediaType: "image",
					mediaSubtype: "jpg",
					sourceModule: moduleName,
					category: "Extensions",
					categoryType: "extension",
					searchableText: `${name} ${moduleName} extension`
				};
				allTemplates.push(enhancedTemplate);
			});
		});
		return allTemplates.filter((template) => !template.requiresCustomNodes?.length);
	});
	/**
	* Filter templates by category ID using stored filter mappings
	*/
	const filterTemplatesByCategory = (categoryId) => {
		if (categoryId === "all") return enhancedTemplates.value;
		if (categoryId.startsWith("basics-")) return enhancedTemplates.value.filter((t) => t.isEssential && t.category?.toLowerCase().replace(/\s+/g, "-") === categoryId.replace("basics-", ""));
		if (categoryId === "popular") return enhancedTemplates.value;
		if (categoryId === "partner-nodes") return enhancedTemplates.value.filter((t) => t.isPartnerNode);
		if (categoryId.startsWith("extension-")) {
			const moduleName = categoryId.replace("extension-", "");
			return enhancedTemplates.value.filter((t) => t.sourceModule === moduleName);
		}
		const filter = categoryFilters.value.get(categoryId);
		if (!filter) return enhancedTemplates.value;
		return enhancedTemplates.value.filter((template) => {
			if (filter.category && template.category !== filter.category) return false;
			if (filter.categoryGroup && template.categoryGroup !== filter.categoryGroup) return false;
			return true;
		});
	};
	/**
	* New navigation structure dynamically built from JSON categories
	*/
	const navGroupedTemplates = computed(() => {
		if (!isLoaded.value) return [];
		const items = [];
		categoryFilters.value.clear();
		items.push({
			id: "all",
			label: st("templateWorkflows.category.All", "All Templates"),
			icon: getCategoryIcon("all")
		});
		items.push({
			id: "popular",
			label: st("templateWorkflows.category.Popular", "Popular"),
			icon: "icon-[lucide--flame]"
		});
		const essentialCats = coreTemplates.value.filter((cat) => cat.isEssential && cat.templates.length > 0);
		if (essentialCats.length > 0) essentialCats.forEach((essentialCat) => {
			const categoryIcon = essentialCat.icon;
			const categoryTitle = essentialCat.title;
			const categoryId = generateCategoryId("basics", essentialCat.title);
			items.push({
				id: categoryId,
				label: st(`templateWorkflows.category.${normalizeI18nKey(categoryTitle)}`, categoryTitle),
				icon: categoryIcon || getCategoryIcon(essentialCat.type || "getting-started")
			});
		});
		const categoryGroups = /* @__PURE__ */ new Map();
		coreTemplates.value.forEach((category) => {
			if (category.isEssential) return;
			const categoryGroup = category.category;
			const categoryIcon = category.icon;
			if (categoryGroup) {
				if (!categoryGroups.has(categoryGroup)) categoryGroups.set(categoryGroup, {
					title: categoryGroup,
					items: []
				});
				const group = categoryGroups.get(categoryGroup);
				const categoryId = generateCategoryId(categoryGroup, category.title);
				categoryFilters.value.set(categoryId, {
					category: category.title,
					categoryGroup
				});
				group.items.push({
					id: categoryId,
					label: st(`templateWorkflows.category.${normalizeI18nKey(category.title)}`, category.title),
					icon: categoryIcon || getCategoryIcon(category.type || "default")
				});
			}
		});
		categoryGroups.forEach((group, groupName) => {
			if (group.items.length > 0) items.push({
				title: st(`templateWorkflows.category.${normalizeI18nKey(groupName)}`, groupName.split(" ").map((word) => word.charAt(0).toUpperCase() + word.slice(1).toLowerCase()).join(" ")),
				items: group.items
			});
		});
		if (enhancedTemplates.value.filter((t) => t.isPartnerNode).length > 0) items.push({
			id: "partner-nodes",
			label: st("templateWorkflows.category.Partner Nodes", "Partner Nodes"),
			icon: "icon-[lucide--handshake]"
		});
		if (enhancedTemplates.value.filter((t) => t.sourceModule !== "default").length > 0) {
			const extensionItems = Array.from(new Set(enhancedTemplates.value.filter((t) => t.sourceModule !== "default").map((t) => t.sourceModule))).sort().map((moduleName) => ({
				id: `extension-${moduleName}`,
				label: st(`templateWorkflows.category.${normalizeI18nKey(moduleName)}`, moduleName),
				icon: getCategoryIcon("extensions")
			}));
			items.push({
				title: st("templateWorkflows.category.Extensions", "Extensions"),
				items: extensionItems,
				collapsible: true
			});
		}
		return items;
	});
	function resolveCategoryId(categoryId) {
		const categoryIds = navGroupedTemplates.value.flatMap((item) => "id" in item ? item.id : item.items.map(({ id }) => id));
		if (categoryIds.includes(categoryId)) return categoryId;
		return categoryIds.includes("popular") ? "popular" : "all";
	}
	async function fetchCoreTemplates() {
		const locale = i18n.global.locale.value;
		const [coreResult, englishResult, logoIndexResult] = await Promise.all([
			api.getCoreWorkflowTemplates(locale),
			Promise.resolve([]),
			fetchLogoIndex()
		]);
		coreTemplates.value = coreResult;
		englishTemplates.value = englishResult;
		logoIndex.value = logoIndexResult;
		const coreNames = coreTemplates.value.flatMap((category) => category.templates.map((template) => template.name));
		const customNames = Object.values(customTemplates.value).flat();
		knownTemplateNames.value = /* @__PURE__ */ new Set([...coreNames, ...customNames]);
	}
	async function loadWorkflowTemplates() {
		try {
			if (!isLoaded.value) {
				customTemplates.value = await api.getWorkflowTemplates();
				await fetchCoreTemplates();
				isLoaded.value = true;
			}
		} catch (error) {
			console.error("Error fetching workflow templates:", error);
		}
	}
	watch(() => i18n.global.locale.value, async () => {
		if (!isLoaded.value) return;
		try {
			await fetchCoreTemplates();
		} catch (error) {
			console.error("Error reloading templates for new locale:", error);
		}
	});
	async function fetchLogoIndex() {
		try {
			const response = await fetch(api.fileURL("/templates/index_logo.json"));
			if (!response.headers.get("content-type")?.includes("application/json")) return {};
			const data = await response.json();
			const result = zLogoIndex.safeParse(data);
			return result.success ? result.data : {};
		} catch {
			return {};
		}
	}
	function getLogoUrl(provider) {
		const logoPath = logoIndex.value[provider];
		if (!logoPath) return "";
		if (!/^[a-z0-9_\-./]+\.(png|jpg|jpeg|svg|webp)$/i.test(logoPath) || logoPath.includes("..") || logoPath.startsWith("/")) return "";
		return api.fileURL(`/templates/${logoPath}`);
	}
	function getEnglishMetadata(templateName) {
		if (englishTemplates.value.length === 0) return null;
		for (const category of englishTemplates.value) {
			const template = category.templates.find((t) => t.name === templateName);
			if (template) return {
				tags: template.tags,
				category: category.title,
				useCase: template.useCase,
				models: template.models,
				license: template.license
			};
		}
		return null;
	}
	return {
		groupedTemplates,
		navGroupedTemplates,
		enhancedTemplates,
		filterTemplatesByCategory,
		resolveCategoryId,
		isLoaded,
		loadWorkflowTemplates,
		loadingTemplateId,
		startTemplateLoad,
		startTemplateGraphLoad,
		finishTemplateLoad,
		cancelTemplateLoad,
		knownTemplateNames,
		getTemplateByName,
		getEnglishMetadata,
		getLogoUrl
	};
});
// src/platform/telemetry/utils/getExecutionContext.ts
function getExecutionContext() {
	const workflowStore = useWorkflowStore();
	const templatesStore = useWorkflowTemplatesStore();
	const nodeDefStore = useNodeDefStore();
	const activeWorkflow = workflowStore.activeWorkflow;
	const nodeCounts = reduceAllNodes(useApp().rootGraph, (metrics, node) => {
		const nodeDef = nodeDefStore.fromLGraphNode(node);
		const isCustomNode = nodeDef?.nodeSource.type === NodeSourceType.CustomNodes;
		const isApiNode = nodeDef?.api_node;
		const isSubgraph = typeof node.isSubgraphNode === "function" && node.isSubgraphNode();
		if (isApiNode) {
			metrics.has_api_nodes = true;
			const canonicalName = nodeDef.name;
			if (canonicalName && !metrics.api_node_names.includes(canonicalName)) metrics.api_node_names.push(canonicalName);
		}
		const isToolkitNode = TOOLKIT_NODES.has(node.type);
		if (isToolkitNode) {
			metrics.has_toolkit_nodes = true;
			const trackingName = nodeDef?.name ?? node.type;
			if (!metrics.toolkit_node_names.includes(trackingName)) metrics.toolkit_node_names.push(trackingName);
		}
		metrics.custom_node_count += isCustomNode ? 1 : 0;
		metrics.api_node_count += isApiNode ? 1 : 0;
		metrics.toolkit_node_count += isToolkitNode ? 1 : 0;
		metrics.subgraph_count += isSubgraph ? 1 : 0;
		metrics.total_node_count += 1;
		return metrics;
	}, {
		custom_node_count: 0,
		api_node_count: 0,
		toolkit_node_count: 0,
		subgraph_count: 0,
		total_node_count: 0,
		has_api_nodes: false,
		api_node_names: [],
		has_toolkit_nodes: false,
		toolkit_node_names: []
	});
	if (activeWorkflow?.filename) {
		const templateName = activeWorkflow.fullFilename.replace(/\.json$/i, "");
		if (templatesStore.knownTemplateNames.has(templateName)) {
			const template = templatesStore.getTemplateByName(templateName);
			const englishMetadata = templatesStore.getEnglishMetadata(templateName);
			return {
				is_template: true,
				workflow_name: templateName,
				template_source: template?.sourceModule,
				template_category: englishMetadata?.category ?? template?.category,
				template_tags: englishMetadata?.tags ?? template?.tags,
				template_models: englishMetadata?.models ?? template?.models,
				template_use_case: englishMetadata?.useCase ?? template?.useCase,
				template_license: englishMetadata?.license ?? template?.license,
				...nodeCounts
			};
		}
		return {
			is_template: false,
			workflow_name: activeWorkflow.filename,
			...nodeCounts
		};
	}
	return {
		is_template: false,
		workflow_name: void 0,
		...nodeCounts
	};
}
export { useWorkflowTemplatesStore as n, zTemplateInput as r, getExecutionContext as t };
