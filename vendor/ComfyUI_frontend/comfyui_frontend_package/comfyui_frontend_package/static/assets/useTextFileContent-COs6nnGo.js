import "./rolldown-runtime-BRpiWFbD.js";
import { Un as computedAsync } from "./vendor-reka-ui-CdjMsLQH.js";
import { Lt as ref, Wt as toValue } from "./vendor-vue-core-xxWoVcO6.js";
// src/composables/useTextFileContent.ts
function useTextFileContent(source) {
	const isLoading = ref(false);
	const hasError = ref(false);
	return {
		textContent: computedAsync(async () => {
			hasError.value = false;
			const { content, url } = toValue(source) ?? {};
			if (content !== void 0) return content;
			if (!url) return "";
			const response = await fetch(url);
			if (!response.ok) {
				hasError.value = true;
				return "";
			}
			return await response.text();
		}, "", {
			evaluating: isLoading,
			onError: () => {
				hasError.value = true;
			}
		}),
		isLoading,
		hasError
	};
}
export { useTextFileContent as t };
