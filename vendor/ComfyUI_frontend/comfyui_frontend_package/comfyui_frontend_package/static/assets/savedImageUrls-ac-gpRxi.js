import "./rolldown-runtime-BRpiWFbD.js";
import { h as zResultItem, n as api } from "./api-DTnuz4nY.js";
import { l as array } from "./vendor-zod-D92eNrQO.js";
import { n as useApp } from "./appInstance-r1LPhlrK.js";
// src/renderer/extensions/vueNodes/widgets/utils/savedImageUrls.ts
var NO_IMAGES = [];
var zSavedImages = array(zResultItem);
function savedImageUrls(saved) {
	const parsed = zSavedImages.safeParse(saved);
	if (!parsed.success) return NO_IMAGES;
	const rand = useApp().getRandParam();
	const previewParam = useApp().getPreviewFormatParam();
	return parsed.data.map((item) => {
		const params = new URLSearchParams(item);
		return api.apiURL(`/view?${params}${previewParam}${rand}`);
	});
}
export { savedImageUrls as t };
