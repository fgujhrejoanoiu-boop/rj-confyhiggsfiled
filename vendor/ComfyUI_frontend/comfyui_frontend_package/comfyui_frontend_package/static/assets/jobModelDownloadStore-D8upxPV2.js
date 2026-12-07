import "./rolldown-runtime-BRpiWFbD.js";
import { Bt as shallowRef, d as defineStore } from "./vendor-vue-core-xxWoVcO6.js";
import { Kt as zModelDownloadData } from "./requestTimeout-GIQqyddr.js";
import { i as reportError } from "./reportError-CUQVjaiG.js";
import { n as api } from "./api-DTnuz4nY.js";
// src/platform/queue/stores/jobModelDownloadStore.ts
var zModelDownloadMessage = zModelDownloadData.pick({
	status: true,
	name: true,
	index: true,
	count: true,
	bytes_downloaded: true,
	bytes_total: true,
	progress: true,
	prompt_id: true
});
/**
* Model downloads of queued Cloud jobs, by job id, from `model_download`
* events; a job's entry ends when its file stops downloading, or the job
* starts running or ends.
*/
var useJobModelDownloadStore = defineStore("jobModelDownload", () => {
	const downloads = shallowRef(/* @__PURE__ */ new Map());
	let reportedMalformed = false;
	function update(jobId, download) {
		if (!download && !downloads.value.has(jobId)) return;
		const next = new Map(downloads.value);
		if (download) next.set(jobId, download);
		else next.delete(jobId);
		downloads.value = next;
	}
	function handleModelDownload(event) {
		const parsed = zModelDownloadMessage.safeParse(event.detail);
		if (!parsed.success) {
			if (!reportedMalformed) {
				reportedMalformed = true;
				reportError(parsed.error, {
					surface: "platform",
					errorType: "error_parsing_model_download_message",
					level: "warning"
				});
			}
			return;
		}
		const message = parsed.data;
		update(message.prompt_id, message.status === "downloading" ? {
			name: message.name,
			index: message.index,
			count: message.count,
			bytesDownloaded: message.bytes_downloaded,
			bytesTotal: message.bytes_total,
			progress: message.progress
		} : void 0);
	}
	function handleJobMoved(event) {
		update(event.detail.prompt_id, void 0);
	}
	api.addEventListener("model_download", handleModelDownload);
	api.addEventListener("execution_start", handleJobMoved);
	api.addEventListener("progress", handleJobMoved);
	api.addEventListener("progress_state", handleJobMoved);
	api.addEventListener("execution_success", handleJobMoved);
	api.addEventListener("execution_error", handleJobMoved);
	api.addEventListener("execution_interrupted", handleJobMoved);
	function downloadFor(jobId) {
		return downloads.value.get(jobId);
	}
	function reconcileActiveJobs(activeJobIds) {
		const ended = [...downloads.value.keys()].filter((jobId) => !activeJobIds.has(jobId));
		if (!ended.length) return;
		const next = new Map(downloads.value);
		for (const jobId of ended) next.delete(jobId);
		downloads.value = next;
	}
	return {
		downloadFor,
		reconcileActiveJobs
	};
});
export { useJobModelDownloadStore as t };
