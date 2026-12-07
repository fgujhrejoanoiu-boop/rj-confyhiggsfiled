import "./rolldown-runtime-BRpiWFbD.js";
import { Lt as ref } from "./vendor-vue-core-xxWoVcO6.js";
import { t as useCopyToClipboard } from "./useCopyToClipboard-ti-NZhzH.js";
// src/platform/workspace/composables/useBriefCopy.ts
/** Copies an agent brief, one at a time, and says whether the last landed. */
function useBriefCopy() {
	const { copyToClipboard } = useCopyToClipboard();
	const isCopying = ref(false);
	const copied = ref(false);
	/** Runs a copy that resolves whether it landed; ignored while one runs. */
	async function copyWith(write) {
		if (isCopying.value) return;
		isCopying.value = true;
		copied.value = false;
		try {
			copied.value = await write();
		} finally {
			isCopying.value = false;
		}
	}
	function copy(brief) {
		return copyWith(() => copyToClipboard(brief, { toastOnSuccess: false }));
	}
	return {
		isCopying,
		copied,
		copy,
		copyWith
	};
}
// src/platform/workflow/deploy/utils/agentApps.ts
var AGENT_APP_LINKS = {
	claude: (encodedPrompt) => `claude://code/new?q=${encodedPrompt}`,
	codex: (encodedPrompt) => `codex://new?prompt=${encodedPrompt}`
};
var SURROGATES = /([\uD800-\uDBFF][\uDC00-\uDFFF])|[\uD800-\uDFFF]/g;
function wellFormed(text) {
	return text.replace(SURROGATES, (_, pair) => pair ?? "�");
}
function agentAppUrl(app, prompt) {
	return AGENT_APP_LINKS[app](encodeURIComponent(wellFormed(prompt)));
}
var LAUNCHER_FRAME_ID = "agent-app-launcher";
function hiddenLauncherFrame() {
	const existing = document.getElementById(LAUNCHER_FRAME_ID);
	if (existing instanceof HTMLIFrameElement) return existing;
	const frame = document.createElement("iframe");
	frame.id = LAUNCHER_FRAME_ID;
	frame.hidden = true;
	return document.body.appendChild(frame);
}
/** Starts a new session in the desktop app with the prompt in its composer, unsent. */
function openAgentApp(app, prompt) {
	hiddenLauncherFrame().src = agentAppUrl(app, prompt);
}
export { useBriefCopy as n, openAgentApp as t };
