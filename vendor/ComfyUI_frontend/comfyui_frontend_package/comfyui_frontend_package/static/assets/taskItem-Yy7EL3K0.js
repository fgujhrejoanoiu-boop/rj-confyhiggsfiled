import "./rolldown-runtime-BRpiWFbD.js";
import { h as parseTaskOutput, o as filterPreviewableResults } from "./resultItemUrl-vskUnnaC.js";
// packages/api-client/src/jobs/taskItem.ts
var TaskItemImpl = class TaskItemImpl {
	job;
	outputs;
	flatOutputs;
	constructor(job, outputs, flatOutputs) {
		this.job = job;
		const effectiveOutputs = outputs ?? (job.preview_output ? { [job.preview_output.nodeId]: { [job.preview_output.mediaType]: [job.preview_output] } } : {});
		this.outputs = effectiveOutputs;
		this.flatOutputs = flatOutputs ?? this.calculateFlatOutputs();
	}
	calculateFlatOutputs() {
		return parseTaskOutput(this.outputs);
	}
	get previewableOutputs() {
		return filterPreviewableResults(this.flatOutputs);
	}
	get previewOutput() {
		const previewable = this.previewableOutputs;
		return previewable.findLast((output) => output.type === "output") ?? previewable.at(-1);
	}
	get taskType() {
		switch (this.job.status) {
			case "in_progress": return "Running";
			case "pending":
			case "held_budget": return "Pending";
			default: return "History";
		}
	}
	get apiTaskType() {
		switch (this.taskType) {
			case "Running":
			case "Pending": return "queue";
			case "History": return "history";
		}
	}
	get key() {
		return this.jobId + this.displayStatus;
	}
	get jobId() {
		return this.job.id;
	}
	get outputsCount() {
		return this.job.outputs_count ?? void 0;
	}
	get previewableOutputsCount() {
		return this.job.previewable_outputs_count ?? void 0;
	}
	get status() {
		return this.job.status;
	}
	get errorMessage() {
		return this.job.execution_error?.exception_message ?? void 0;
	}
	get executionError() {
		return this.job.execution_error ?? void 0;
	}
	get workflowId() {
		return this.job.workflow_id ?? void 0;
	}
	get createTime() {
		return this.job.create_time;
	}
	get interrupted() {
		return this.job.status === "failed" && this.job.execution_error?.exception_type === "InterruptProcessingException";
	}
	get isHistory() {
		return this.taskType === "History";
	}
	get isRunning() {
		return this.taskType === "Running";
	}
	get displayStatus() {
		switch (this.job.status) {
			case "in_progress": return "Running";
			case "pending": return "Pending";
			case "completed": return "Completed";
			case "failed": return "Failed";
			case "cancelled": return "Cancelled";
			case "held_budget": return "Held";
		}
	}
	get executionStartTimestamp() {
		return this.job.execution_start_time ?? void 0;
	}
	get executionEndTimestamp() {
		return this.job.execution_end_time ?? void 0;
	}
	get executionTime() {
		if (!this.executionStartTimestamp || !this.executionEndTimestamp) return;
		return this.executionEndTimestamp - this.executionStartTimestamp;
	}
	get executionTimeInSeconds() {
		return this.executionTime !== void 0 ? this.executionTime / 1e3 : void 0;
	}
	flatten() {
		if (this.displayStatus !== "Completed") return [this];
		return this.flatOutputs.map((output, i) => new TaskItemImpl({
			...this.job,
			id: `${this.jobId}-${i}`
		}, { [output.nodeId]: { [output.mediaType]: [output] } }, [output]));
	}
};
export { TaskItemImpl as t };
