import "./rolldown-runtime-BRpiWFbD.js";
import { t as useCurrentUser } from "./useCurrentUser-DZl2tIO8.js";
import { f as t } from "./i18n-OvyeX6hR.js";
import { t as useDialogStore } from "./dialogStore-Ddforclw.js";
import { G as defineComponent, R as createElementBlock, U as createVNode, ut as openBlock } from "./vendor-vue-core-xxWoVcO6.js";
import { t as TypeformEmbed_default } from "./TypeformEmbed-JlcUi10j.js";
import { n as useTelemetry } from "./src-lQcnQeYD.js";
import { h as buildFeedbackHiddenFields, m as FEEDBACK_TYPEFORM_ID } from "./dialogService-BYfPDCyq.js";
// src/platform/surveys/TypeformDialogContent.vue?vue&type=script&setup=true&lang.ts
var _hoisted_1 = { class: "h-[70vh] min-h-96" };
// src/platform/surveys/TypeformDialogContent.vue
var TypeformDialogContent_default = /* @__PURE__ */ defineComponent({
	__name: "TypeformDialogContent",
	props: {
		typeformId: {},
		hiddenFields: {}
	},
	setup(__props) {
		return (_ctx, _cache) => {
			return openBlock(), createElementBlock("div", _hoisted_1, [createVNode(TypeformEmbed_default, {
				"typeform-id": __props.typeformId,
				"hidden-fields": __props.hiddenFields,
				"redirect-target": "_self"
			}, null, 8, ["typeform-id", "hidden-fields"])]);
		};
	}
});
// src/platform/surveys/openTypeformDialog.ts
function openTypeformDialog({ typeformId, title, hiddenFields, key }) {
	useDialogStore().showDialog({
		key: key ?? `typeform-${typeformId}`,
		title,
		component: TypeformDialogContent_default,
		props: {
			typeformId,
			hiddenFields
		},
		dialogComponentProps: { size: "lg" }
	});
}
// src/platform/support/feedbackDialog.ts
function openFeedbackDialog(source, { typeformId = FEEDBACK_TYPEFORM_ID, extraTags = {} } = {}) {
	const { userEmail } = useCurrentUser();
	useTelemetry()?.trackUiButtonClicked({
		button_id: "feedback_button_clicked",
		element_group: source
	});
	openTypeformDialog({
		key: "global-feedback",
		typeformId,
		title: t("feedback.title"),
		hiddenFields: buildFeedbackHiddenFields(source, Object.fromEntries(Object.entries({
			email: userEmail.value,
			...extraTags
		}).flatMap(([key, value]) => value ? [[key, value]] : [])))
	});
}
export { openFeedbackDialog as t };
