import "./rolldown-runtime-BRpiWFbD.js";
import { Et as withCtx, G as defineComponent, H as createTextVNode, I as createBlock, Jt as normalizeClass, Kt as unref, L as createCommentVNode, Lt as ref, O as Fragment, P as computed, R as createElementBlock, U as createVNode, Zt as toDisplayString, ft as renderList, ut as openBlock, vt as useId } from "./vendor-vue-core-xxWoVcO6.js";
import { Qn as useAsyncState } from "./vendor-reka-ui-CdjMsLQH.js";
import { t as useToast } from "./toastStore-CzWiSO09.js";
import { r as useI18n } from "./vendor-i18n-n2l7ieho.js";
import { t as Button_default } from "./Button-CoT2AfEN.js";
import { i as TagsInputInput_default, t as TagEditor_default } from "./TagEditor-Devj4Uzh.js";
import { n as useTelemetry } from "./src-lQcnQeYD.js";
import { t as useTeamWorkspaceStore } from "./teamWorkspaceStore-CSah9ulw.js";
import { t as cn } from "./src-BVoFnOlM.js";
// packages/account-ui/src/billing/checkout/inviteEmails.ts
var EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
var EMAIL_DELIMITER = /[,\s]+/;
function normalizeEmail(value) {
	return value.trim().toLowerCase();
}
function isValidEmail(email) {
	return EMAIL_REGEX.test(email);
}
function sanitizeInviteEmails(values, limit) {
	const unique = [...new Set(values.map(normalizeEmail).filter(Boolean))];
	return unique.length > limit ? unique.slice(0, limit) : unique;
}
// src/platform/workspace/components/InviteMembersForm.vue?vue&type=script&setup=true&lang.ts
var _hoisted_1 = { class: "flex flex-col gap-2" };
var _hoisted_2 = [
	"id",
	"role",
	"aria-live"
];
var MAX_INVITES_PER_BATCH = 30;
// src/platform/workspace/components/InviteMembersForm.vue
var InviteMembersForm_default = /* @__PURE__ */ defineComponent({
	__name: "InviteMembersForm",
	props: {
		submitLabel: {},
		placeholder: {},
		source: {},
		cancelLabel: {},
		maxSeats: { default: () => MAX_INVITES_PER_BATCH },
		occupiedSeats: { default: 0 },
		showSubmit: {
			type: Boolean,
			default: true
		},
		autoFocus: {
			type: Boolean,
			default: false
		},
		tagsInputClass: { default: "min-h-10 w-full bg-muted px-3 focus-within:bg-muted hover:bg-muted/80" }
	},
	emits: [
		"invitesCreated",
		"submitted",
		"cancel"
	],
	setup(__props, { expose: __expose, emit: __emit }) {
		const emit = __emit;
		const { t } = useI18n();
		const toast = useToast();
		const telemetry = useTelemetry();
		const workspaceStore = useTeamWorkspaceStore();
		const emails = ref([]);
		const invitedEmails = ref([]);
		const invitedInvites = ref([]);
		const loading = ref(false);
		const { state: pendingInvites, execute: refreshPendingInvites } = useAsyncState(async () => {
			try {
				return await workspaceStore.fetchPendingInvites();
			} catch (error) {
				console.error(error);
				return [];
			}
		}, workspaceStore.pendingInvites, { immediate: false });
		const pendingInvitesRequest = refreshPendingInvites();
		const invalidEmailsHintId = useId();
		const pendingInvitesHintId = useId();
		const seatLimitHintId = useId();
		const invalidEmails = computed(() => emails.value.filter((email) => !isValidEmail(email)));
		const pendingInviteEmailSet = computed(() => new Set(pendingInvites.value.map((invite) => normalizeEmail(invite.email))));
		const alreadyInvitedEmails = computed(() => emails.value.filter((email) => pendingInviteEmailSet.value.has(email)));
		const newInviteEmails = computed(() => emails.value.filter((email) => !pendingInviteEmailSet.value.has(email)));
		const remainingSeats = computed(() => {
			if (__props.maxSeats === null || __props.occupiedSeats === null) return null;
			return __props.maxSeats === 0 ? MAX_INVITES_PER_BATCH : Math.max(0, __props.maxSeats - __props.occupiedSeats);
		});
		const seatOverage = computed(() => {
			if (remainingSeats.value === null) return 0;
			return Math.max(0, newInviteEmails.value.length - remainingSeats.value);
		});
		const canSubmit = computed(() => remainingSeats.value !== null && emails.value.length > 0 && newInviteEmails.value.length > 0 && invalidEmails.value.length === 0 && seatOverage.value === 0);
		const validationHints = computed(() => [
			invalidEmails.value.length > 0 ? {
				id: invalidEmailsHintId,
				role: "alert",
				class: "text-destructive",
				message: t("workspacePanel.inviteMemberDialog.invalidEmailCount", invalidEmails.value.length)
			} : null,
			alreadyInvitedEmails.value.length > 0 ? {
				id: pendingInvitesHintId,
				ariaLive: "polite",
				class: "text-warning",
				message: alreadyInvitedEmails.value.length === 1 ? t("workspacePanel.inviteMemberDialog.pendingInviteSingle") : t("workspacePanel.inviteMemberDialog.pendingInviteCount", { count: alreadyInvitedEmails.value.length })
			} : null,
			seatOverage.value > 0 ? {
				id: seatLimitHintId,
				role: "alert",
				class: "text-destructive",
				message: t("workspacePanel.inviteMemberDialog.seatLimitExceeded", {
					max: __props.maxSeats,
					overage: seatOverage.value
				})
			} : null
		].filter((hint) => hint !== null));
		const describedBy = computed(() => validationHints.value.map((hint) => hint.id).join(" ") || void 0);
		function onEmailsUpdate(value) {
			emails.value = sanitizeInviteEmails(value, MAX_INVITES_PER_BATCH);
		}
		async function onSubmit() {
			if (loading.value || !canSubmit.value) return;
			loading.value = true;
			try {
				await pendingInvitesRequest;
				if (!canSubmit.value) return;
				const emailSnapshot = [...newInviteEmails.value];
				if (emailSnapshot.length === 0) return;
				const results = await Promise.allSettled(emailSnapshot.map((email) => workspaceStore.createInvite(email)));
				const failedEmails = emailSnapshot.filter((_, index) => results[index].status === "rejected");
				const successfulEmails = emailSnapshot.filter((_, index) => results[index].status === "fulfilled");
				const createdInvites = results.flatMap((result) => result.status === "fulfilled" ? [result.value] : []);
				if (successfulEmails.length > 0) {
					invitedEmails.value.push(...successfulEmails);
					invitedInvites.value.push(...createdInvites);
					telemetry?.trackWorkspaceInviteSent({
						source: __props.source,
						count: successfulEmails.length
					});
					emit("invitesCreated", createdInvites);
				}
				if (failedEmails.length === 0) {
					emit("submitted", [...invitedEmails.value], [...invitedInvites.value]);
					return;
				}
				telemetry?.trackWorkspaceInviteFailed({
					source: __props.source,
					attempted_count: emailSnapshot.length,
					failed_count: failedEmails.length
				});
				emails.value = failedEmails;
				toast.error(t("workspacePanel.inviteMemberDialog.failedCount", failedEmails.length), { duration: 5e3 });
			} finally {
				loading.value = false;
			}
		}
		__expose({
			submit: onSubmit,
			get canSubmit() {
				return canSubmit.value;
			},
			get loading() {
				return loading.value;
			}
		});
		return (_ctx, _cache) => {
			return openBlock(), createElementBlock("div", _hoisted_1, [
				createVNode(TagEditor_default, {
					"always-editing": "",
					"add-on-paste": "",
					"add-on-blur": "",
					delimiter: unref(EMAIL_DELIMITER),
					"convert-value": unref(normalizeEmail),
					"model-value": emails.value,
					class: normalizeClass(unref(cn)("max-h-48 overflow-y-auto", __props.tagsInputClass)),
					"item-class": (email) => unref(cn)("rounded-full", !unref(isValidEmail)(email) && "bg-destructive/20 text-destructive"),
					"onUpdate:modelValue": onEmailsUpdate
				}, {
					input: withCtx(() => [createVNode(unref(TagsInputInput_default), {
						"auto-focus": __props.autoFocus,
						class: "min-w-0 text-sm",
						"aria-label": __props.placeholder,
						"aria-describedby": describedBy.value,
						placeholder: emails.value.length === 0 ? __props.placeholder : void 0
					}, null, 8, [
						"auto-focus",
						"aria-label",
						"aria-describedby",
						"placeholder"
					])]),
					_: 1
				}, 8, [
					"delimiter",
					"convert-value",
					"model-value",
					"class",
					"item-class"
				]),
				(openBlock(true), createElementBlock(Fragment, null, renderList(validationHints.value, (hint) => {
					return openBlock(), createElementBlock("p", {
						id: hint.id,
						key: hint.id,
						role: hint.role,
						"aria-live": hint.ariaLive,
						class: normalizeClass(unref(cn)("m-0 text-xs", hint.class))
					}, toDisplayString(hint.message), 11, _hoisted_2);
				}), 128)),
				__props.showSubmit ? (openBlock(), createElementBlock("div", {
					key: 0,
					class: normalizeClass(unref(cn)("flex", __props.cancelLabel ? "items-center justify-end gap-4" : "flex-col"))
				}, [__props.cancelLabel ? (openBlock(), createBlock(unref(Button_default), {
					key: 0,
					variant: "muted-textonly",
					size: "lg",
					onClick: _cache[0] || (_cache[0] = ($event) => _ctx.$emit("cancel"))
				}, {
					default: withCtx(() => [createTextVNode(toDisplayString(__props.cancelLabel), 1)]),
					_: 1
				})) : createCommentVNode("", true), createVNode(unref(Button_default), {
					variant: "secondary",
					size: "lg",
					class: normalizeClass(unref(cn)(!__props.cancelLabel && "w-full")),
					loading: loading.value,
					disabled: !canSubmit.value,
					"aria-busy": loading.value,
					"aria-label": loading.value ? _ctx.$t("g.loading") : __props.submitLabel,
					onClick: onSubmit
				}, {
					default: withCtx(() => [createTextVNode(toDisplayString(__props.submitLabel), 1)]),
					_: 1
				}, 8, [
					"class",
					"loading",
					"disabled",
					"aria-busy",
					"aria-label"
				])], 2)) : createCommentVNode("", true)
			]);
		};
	}
});
export { InviteMembersForm_default as t };
