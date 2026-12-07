import "./rolldown-runtime-BRpiWFbD.js";
import { f as t } from "./i18n-OvyeX6hR.js";
import { t as useSettingStore } from "./settingStore-BaLbTeox.js";
import { t as openFeedbackDialog } from "./feedbackDialog-aaK30Jwq.js";
// src/extensions/core/cloudFeedbackTopbarButton.ts
function feedbackButton() {
	return {
		icon: "icon-[lucide--megaphone] size-4",
		label: t("actionbar.feedback"),
		tooltip: t("actionbar.feedbackTooltip"),
		onClick: () => openFeedbackDialog("action-bar")
	};
}
var feedbackButtonExtension = {
	name: "Comfy.FeedbackButton",
	get actionBarButtons() {
		return useSettingStore().get("Comfy.UI.TabBarLayout") === "Legacy" ? [feedbackButton()] : [];
	}
};
window.comfyAPI = window.comfyAPI || {};
window.comfyAPI.cloudFeedbackTopbarButton = window.comfyAPI.cloudFeedbackTopbarButton || {};
window.comfyAPI.cloudFeedbackTopbarButton.feedbackButtonExtension = feedbackButtonExtension;
export { feedbackButtonExtension };
