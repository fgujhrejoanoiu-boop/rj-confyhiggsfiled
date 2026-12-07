import "./rolldown-runtime-BRpiWFbD.js";
import { Wt as toValue } from "./vendor-vue-core-xxWoVcO6.js";
import { t as useFeatureFlags } from "./useFeatureFlags-C-Rah0yy.js";
import { F as cappedTotalParams, R as assetResponseSchema, r as encodeParams, t as useAssetsStore } from "./assetsStore-l_XrSCSE.js";
import { f as getAssetSubfolder } from "./metadata-BhFZHsYK.js";
import { n as api } from "./api-DTnuz4nY.js";
import { n as parseAnnotatedPath } from "./createAnnotatedPath-D5CVF9Gx.js";
import { O as parseFilePath } from "./formatUtil-CVVfOH6u.js";
// src/platform/assets/integration/resolveWidgetValueAsset.ts
function getAssetRelativePath(asset) {
	const subfolder = getAssetSubfolder(asset);
	return subfolder ? `${subfolder}/${asset.name}` : asset.name;
}
/** Resolve a widget value to its asset: `null` when confirmed absent, `undefined` when unknown. */
async function resolveWidgetValueAsset(widgetValue, { signal } = {}) {
	const { filepath, rootFolder } = parseAnnotatedPath(widgetValue);
	const { filename: hashFilename } = parseFilePath(/[\\/]$/.test(filepath) ? "" : filepath);
	const relativePath = filepath.replaceAll("\\", "/");
	const isNestedFile = relativePath.includes("/") && !/^(?:blake3:|[a-f0-9]{64}(?:\.|$))/i.test(hashFilename);
	const matchesLegacyIdentity = (asset) => asset.hash ? asset.hash === hashFilename : getAssetRelativePath(asset) === relativePath;
	const assetMatches = (asset) => asset.loader_path ? asset.loader_path.replaceAll("\\", "/") === relativePath || asset.hash === hashFilename : matchesLegacyIdentity(asset);
	const assetsStore = useAssetsStore();
	const inputItems = toValue(assetsStore.inputAssets.items);
	const outputItems = toValue(assetsStore.outputAssets.items);
	const [ownRootItems, otherRootItems] = rootFolder === "input" ? [inputItems, outputItems] : [outputItems, inputItems];
	const storedAsset = ownRootItems.find(assetMatches) ?? (isNestedFile ? void 0 : otherRootItems.find(matchesLegacyIdentity));
	if (storedAsset) return storedAsset;
	if (!useFeatureFlags().flags.assetsEnabled) return void 0;
	if (!hashFilename) return null;
	const page = await fetchAssetPage(encodeParams({
		...isNestedFile ? {
			name_contains: hashFilename,
			tags_all: [rootFolder],
			tags_none: ["missing"]
		} : {
			limit: 1,
			hash: hashFilename,
			include_public: true
		},
		...cappedTotalParams()
	}), signal);
	if (!page) return void 0;
	if (!isNestedFile) return page.assets[0] ?? null;
	return page.assets.find(assetMatches) ?? (page.has_more ? void 0 : null);
}
async function fetchAssetPage(query, signal) {
	const resp = await api.fetchApi(`/assets?${query}`, { signal });
	if (!resp.ok) return void 0;
	const json = await resp.json().catch(() => {});
	const parsed = assetResponseSchema.safeParse(json);
	return parsed.success && !signal?.aborted ? parsed.data : void 0;
}
export { resolveWidgetValueAsset as t };
