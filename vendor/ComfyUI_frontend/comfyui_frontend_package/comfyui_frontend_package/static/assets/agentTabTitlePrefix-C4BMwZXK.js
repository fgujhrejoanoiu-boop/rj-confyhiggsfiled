import "./rolldown-runtime-BRpiWFbD.js";
import { i as reportError } from "./reportError-CUQVjaiG.js";
import { t as useBrowserTabTitleStore } from "./browserTabTitleStore-ngyJphir.js";
// src/workbench/extensions/agent/services/agent/agentTabTitlePrefix.ts
var AGENT_TAB_TITLE_SOURCE = "agent";
var releaseHold;
function setDesktopAttentionNeeded(needed) {
	try {
		window.__comfyDesktop2?.setAttentionNeeded?.(needed);
	} catch (error) {
		reportError(error, {
			surface: "agent",
			errorType: "failure_setting_desktop_attention",
			level: "warning"
		});
	}
}
function applyPrefix(text) {
	useBrowserTabTitleStore().setPrefix(AGENT_TAB_TITLE_SOURCE, text);
	setDesktopAttentionNeeded(Boolean(text));
}
function endHold() {
	const release = releaseHold;
	releaseHold = void 0;
	release?.();
}
/** Sets the agent's browser tab title prefix; an empty value clears it. Ends any hold. */
function setAgentTabTitlePrefix(text) {
	endHold();
	applyPrefix(text);
}
/**
* Keeps the current prefix after its owner is gone. It clears at `deadline`
* (epoch ms) or when `clearOn` fires, and the next
* {@link setAgentTabTitlePrefix} takes over without clearing.
*/
function holdAgentTabTitlePrefixUntil(deadline, clearOn) {
	endHold();
	const clear = () => {
		endHold();
		applyPrefix(null);
	};
	const remaining = deadline - Date.now();
	if (remaining <= 0) {
		clear();
		return;
	}
	const timer = setTimeout(clear, remaining);
	const unsubscribe = clearOn?.(clear);
	releaseHold = () => {
		clearTimeout(timer);
		unsubscribe?.();
	};
}
export { setAgentTabTitlePrefix as n, holdAgentTabTitlePrefixUntil as t };
