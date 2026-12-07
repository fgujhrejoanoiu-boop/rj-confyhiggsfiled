import "./rolldown-runtime-BRpiWFbD.js";
import { t as useToast } from "./toastStore-CzWiSO09.js";
import { f as t } from "./i18n-OvyeX6hR.js";
import { n as api } from "./api-DTnuz4nY.js";
// src/services/uploadTempFile.ts
async function uploadTempFile(file, subfolder) {
	const body = new FormData();
	body.append("image", file);
	body.append("subfolder", subfolder);
	body.append("type", "temp");
	const resp = await api.fetchApi("/upload/image", {
		method: "POST",
		body
	});
	if (resp.status !== 200) {
		const reason = `${resp.status} - ${resp.statusText}`;
		useToast().warning(t("g.uploadFailed", { reason }));
		return {
			ok: false,
			reason
		};
	}
	return {
		file: await resp.json(),
		ok: true
	};
}
export { uploadTempFile as t };
