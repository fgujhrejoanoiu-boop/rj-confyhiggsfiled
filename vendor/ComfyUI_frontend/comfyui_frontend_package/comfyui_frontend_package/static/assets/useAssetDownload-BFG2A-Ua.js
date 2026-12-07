import "./rolldown-runtime-BRpiWFbD.js";
import { r as useI18n } from "./vendor-i18n-n2l7ieho.js";
import { n as downloadFile, r as downloadFileAsBlob } from "./downloadUtil-BdXvGyyC.js";
import { i as reportError } from "./reportError-CUQVjaiG.js";
import { t as useToast } from "./toastStore-CzWiSO09.js";
// src/platform/assets/composables/useAssetDownload.ts
function useAssetDownload() {
	const { t } = useI18n();
	const toast = useToast();
	async function downloadFiles(files) {
		const pending = files.map((file) => {
			try {
				if (file.mode === "direct") {
					downloadFile(file.url, file.filename);
					return Promise.resolve();
				}
				return downloadFileAsBlob(file.url, {
					filename: file.filename,
					fetch: file.fetch,
					preferResponseFilename: file.preferResponseFilename,
					surface: file.surface
				});
			} catch (error) {
				return Promise.reject(error);
			}
		});
		const failures = (await Promise.allSettled(pending)).flatMap((result, index) => result.status === "rejected" ? [{
			cause: result.reason,
			filename: files[index].filename
		}] : []);
		const successCount = files.length - failures.length;
		if (successCount > 0) toast.success(t("g.success"), {
			description: t("mediaAsset.selection.downloadsStarted", successCount),
			duration: 2e3
		});
		if (failures.length > 0) {
			for (const failure of failures) reportError(failure.cause, {
				surface: "assets",
				errorType: "error_downloading_asset",
				context: { filename: failure.filename }
			});
			toast.error(t("g.error"), { description: t("progressToast.downloadsFailed", failures.length) });
		}
	}
	return { downloadFiles };
}
export { useAssetDownload as t };
