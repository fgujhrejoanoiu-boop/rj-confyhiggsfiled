import "./rolldown-runtime-BRpiWFbD.js";
import { n as api } from "./api-DTnuz4nY.js";
import { $ as mergeModels, Dt as withDirectives, Et as withCtx, F as createBaseVNode, G as defineComponent, H as createTextVNode, I as createBlock, Jt as normalizeClass, Kt as unref, L as createCommentVNode, Lt as ref, Nt as markRaw, O as Fragment, P as computed, R as createElementBlock, St as watch, T as withKeys, U as createVNode, Zt as toDisplayString, d as defineStore, et as mergeProps, ft as renderList, ht as resolveDynamicComponent, pt as renderSlot, st as onMounted, ut as openBlock, w as vShow, xt as useTemplateRef, yt as useModel } from "./vendor-vue-core-xxWoVcO6.js";
import { r as useI18n } from "./vendor-i18n-n2l7ieho.js";
import { a as TooltipTrigger_default, c as Tooltip_default, s as TooltipContent_default, t as Button_default } from "./Button-CoT2AfEN.js";
import { t as cn } from "./src-BVoFnOlM.js";
import { t as getErrorMessage } from "./errorUtil-BGbSgWl-.js";
import { r as axios } from "./vendor-axios-P5YX29hy.js";
import { t as useToast } from "./toastStore-CzWiSO09.js";
import { S as isValidUrl } from "./formatUtil-CVVfOH6u.js";
import { t as Switch_default } from "./Switch-CzuW6h2D.js";
import { t as Input_default } from "./Input-D7kAYU0d.js";
import { t as AppColorPicker_default } from "./AppColorPicker-DjxhBCcu.js";
import { t as appendCloudResParam } from "./cloudPreviewUtil-aUD6Vduw.js";
import { i as InputGroup_default, n as InputGroupButton_default, r as InputGroupAddon_default, t as InputGroupInput_default } from "./InputGroupInput-BilWpmfb.js";
import { t as Slider_default } from "./Slider-cjg41W39.js";
import { t as FormNumberField_default } from "./FormNumberField-CZ7Pp1pN.js";
import { n as RadioGroup_default, t as RadioGroupItem_default } from "./RadioGroupItem-MGSbG9G8.js";
import { t as AppSingleSelect_default } from "./AppSingleSelect-DPm5ay9_.js";
// src/components/common/BackgroundImageUpload.vue?vue&type=script&setup=true&lang.ts
var _hoisted_1$7 = { class: "flex gap-2" };
// src/components/common/BackgroundImageUpload.vue
var BackgroundImageUpload_default = /* @__PURE__ */ defineComponent({
	__name: "BackgroundImageUpload",
	props: {
		"modelValue": {},
		"modelModifiers": {}
	},
	emits: ["update:modelValue"],
	setup(__props) {
		const { t } = useI18n();
		const modelValue = useModel(__props, "modelValue");
		const fileInput = ref(null);
		const isUploading = ref(false);
		const triggerFileInput = () => {
			fileInput.value?.click();
		};
		const uploadFile = async (file) => {
			const body = new FormData();
			body.append("image", file);
			body.append("subfolder", "backgrounds");
			const resp = await api.fetchApi("/upload/image", {
				method: "POST",
				body
			});
			if (resp.status !== 200) {
				useToast().warning(t("g.uploadFailed", { reason: `${resp.status} - ${resp.statusText}` }));
				return null;
			}
			const data = await resp.json();
			return data.subfolder ? `${data.subfolder}/${data.name}` : data.name;
		};
		const handleFileUpload = async (event) => {
			const target = event.target;
			if (target.files && target.files[0]) {
				const file = target.files[0];
				isUploading.value = true;
				try {
					const uploadedPath = await uploadFile(file);
					if (uploadedPath) {
						const params = new URLSearchParams({
							filename: uploadedPath,
							type: "input",
							subfolder: "backgrounds"
						});
						appendCloudResParam(params, file.name);
						modelValue.value = `/api/view?${params.toString()}`;
					}
				} catch (error) {
					useToast().warning(t("g.uploadFailed", { reason: getErrorMessage(error) ?? t("g.unknownError") }));
				} finally {
					isUploading.value = false;
				}
			}
		};
		const clearImage = () => {
			modelValue.value = "";
			if (fileInput.value) fileInput.value.value = "";
		};
		return (_ctx, _cache) => {
			return openBlock(), createElementBlock("div", _hoisted_1$7, [
				createVNode(unref(Input_default), {
					modelValue: modelValue.value,
					"onUpdate:modelValue": _cache[0] || (_cache[0] = ($event) => modelValue.value = $event),
					class: "flex-1",
					placeholder: _ctx.$t("g.imageUrl")
				}, null, 8, ["modelValue", "placeholder"]),
				createVNode(unref(Button_default), {
					tooltip: _ctx.$t("g.upload"),
					variant: "secondary",
					size: "sm",
					"aria-label": _ctx.$t("g.upload"),
					disabled: isUploading.value,
					onClick: triggerFileInput
				}, {
					default: withCtx(() => [createBaseVNode("i", { class: normalizeClass(isUploading.value ? "icon-[lucide--loader-circle] animate-spin motion-reduce:animate-none" : "icon-[lucide--upload]") }, null, 2)]),
					_: 1
				}, 8, [
					"tooltip",
					"aria-label",
					"disabled"
				]),
				createVNode(unref(Button_default), {
					tooltip: _ctx.$t("g.clear"),
					variant: "destructive",
					size: "sm",
					"aria-label": _ctx.$t("g.clear"),
					disabled: !modelValue.value,
					onClick: clearImage
				}, {
					default: withCtx(() => [..._cache[1] || (_cache[1] = [createBaseVNode("i", { class: "icon-[lucide--trash-2]" }, null, -1)])]),
					_: 1
				}, 8, [
					"tooltip",
					"aria-label",
					"disabled"
				]),
				createBaseVNode("input", {
					ref_key: "fileInput",
					ref: fileInput,
					type: "file",
					class: "hidden",
					accept: "image/*",
					onChange: handleFileUpload
				}, null, 544)
			]);
		};
	}
});
// packages/design-system/src/components/common/CustomFormValue.vue
var CustomFormValue_default = /* @__PURE__ */ defineComponent({
	__name: "CustomFormValue",
	props: { renderFunction: { type: Function } },
	setup(__props) {
		const props = __props;
		const container = ref(null);
		function renderContent() {
			if (container.value) {
				container.value.innerHTML = "";
				const element = props.renderFunction();
				container.value.appendChild(element);
			}
		}
		onMounted(renderContent);
		watch(() => props.renderFunction, renderContent);
		return (_ctx, _cache) => {
			return openBlock(), createElementBlock("div", {
				ref_key: "container",
				ref: container
			}, null, 512);
		};
	}
});
// src/components/common/FormColorPicker.vue?vue&type=script&setup=true&lang.ts
var _hoisted_1$6 = { class: "color-picker-wrapper flex items-center gap-2" };
// src/components/common/FormColorPicker.vue
var FormColorPicker_default = /* @__PURE__ */ defineComponent({
	inheritAttrs: false,
	__name: "FormColorPicker",
	props: /*@__PURE__*/ mergeModels({
		label: {},
		disabled: {
			type: Boolean,
			default: false
		},
		id: {},
		ariaLabelledby: {}
	}, {
		"modelValue": {},
		"modelModifiers": {}
	}),
	emits: ["update:modelValue"],
	setup(__props) {
		const modelValue = useModel(__props, "modelValue");
		const hexValue = computed({
			get: () => modelValue.value?.startsWith("#") ? modelValue.value : `#${modelValue.value ?? "000000"}`,
			set: (next) => {
				modelValue.value = next.replace(/^#/, "");
			}
		});
		const draftText = ref(modelValue.value ?? "");
		watch(modelValue, (next) => {
			draftText.value = next ?? "";
		});
		const FULL_HEX = /^#?([0-9a-f]{6}|[0-9a-f]{8})$/i;
		function commitDraft() {
			const raw = draftText.value.trim();
			if (raw === "") {
				draftText.value = modelValue.value ?? "";
				return;
			}
			if (FULL_HEX.test(raw)) modelValue.value = raw.replace(/^#/, "").toLowerCase();
			else draftText.value = modelValue.value ?? "";
		}
		return (_ctx, _cache) => {
			return openBlock(), createElementBlock("div", _hoisted_1$6, [createVNode(AppColorPicker_default, {
				id: __props.id,
				modelValue: hexValue.value,
				"onUpdate:modelValue": _cache[0] || (_cache[0] = ($event) => hexValue.value = $event),
				disabled: __props.disabled,
				"aria-labelledby": __props.ariaLabelledby
			}, null, 8, [
				"id",
				"modelValue",
				"disabled",
				"aria-labelledby"
			]), createVNode(unref(Input_default), {
				modelValue: draftText.value,
				"onUpdate:modelValue": _cache[1] || (_cache[1] = ($event) => draftText.value = $event),
				class: "w-28",
				placeholder: __props.label,
				disabled: __props.disabled,
				onBlur: commitDraft,
				onKeydown: withKeys(commitDraft, ["enter"])
			}, null, 8, [
				"modelValue",
				"placeholder",
				"disabled"
			])]);
		};
	}
});
// src/components/common/FormImageUpload.vue?vue&type=script&setup=true&lang.ts
var _hoisted_1$5 = { class: "image-upload-wrapper" };
var _hoisted_2$2 = { class: "flex items-center gap-2" };
var _hoisted_3$2 = ["src"];
var _hoisted_4$1 = {
	key: 1,
	class: "icon-[lucide--image] size-5 text-muted-foreground"
};
var _hoisted_5 = { class: "flex flex-col gap-2" };
// src/components/common/FormImageUpload.vue
var FormImageUpload_default = /* @__PURE__ */ defineComponent({
	__name: "FormImageUpload",
	props: { modelValue: {} },
	emits: ["update:modelValue"],
	setup(__props, { emit: __emit }) {
		const emit = __emit;
		const fileInput = ref(null);
		const triggerFileInput = () => {
			fileInput.value?.click();
		};
		const handleFileUpload = (event) => {
			const target = event.target;
			if (target.files && target.files[0]) {
				const file = target.files[0];
				const reader = new FileReader();
				reader.onload = (e) => {
					emit("update:modelValue", e.target?.result);
				};
				reader.readAsDataURL(file);
			}
		};
		const clearImage = () => {
			emit("update:modelValue", "");
			if (fileInput.value) fileInput.value.value = "";
		};
		return (_ctx, _cache) => {
			return openBlock(), createElementBlock("div", _hoisted_1$5, [createBaseVNode("div", _hoisted_2$2, [createBaseVNode("div", { class: normalizeClass(["preview-box flex size-16 items-center justify-center rounded-sm border p-2", { "bg-background": !__props.modelValue }]) }, [__props.modelValue ? (openBlock(), createElementBlock("img", {
				key: 0,
				src: __props.modelValue,
				class: "max-h-full max-w-full object-contain"
			}, null, 8, _hoisted_3$2)) : (openBlock(), createElementBlock("i", _hoisted_4$1))], 2), createBaseVNode("div", _hoisted_5, [createVNode(unref(Button_default), {
				size: "sm",
				onClick: triggerFileInput
			}, {
				default: withCtx(() => [_cache[0] || (_cache[0] = createBaseVNode("i", { class: "icon-[lucide--upload]" }, null, -1)), createTextVNode(" " + toDisplayString(_ctx.$t("g.upload")), 1)]),
				_: 1
			}), __props.modelValue ? (openBlock(), createBlock(unref(Button_default), {
				key: 0,
				class: "w-full",
				variant: "destructive",
				size: "sm",
				"aria-label": _ctx.$t("g.delete"),
				onClick: clearImage
			}, {
				default: withCtx(() => [..._cache[1] || (_cache[1] = [createBaseVNode("i", { class: "icon-[lucide--trash-2]" }, null, -1)])]),
				_: 1
			}, 8, ["aria-label"])) : createCommentVNode("", true)])]), createBaseVNode("input", {
				ref_key: "fileInput",
				ref: fileInput,
				type: "file",
				class: "hidden",
				accept: "image/*",
				onChange: handleFileUpload
			}, null, 544)]);
		};
	}
});
// src/components/common/FormRadioGroup.vue?vue&type=script&setup=true&lang.ts
var _hoisted_1$4 = ["for"];
// src/components/common/FormRadioGroup.vue
var FormRadioGroup_default = /* @__PURE__ */ defineComponent({
	__name: "FormRadioGroup",
	props: /*@__PURE__*/ mergeModels({
		options: { default: () => [] },
		id: {}
	}, {
		"modelValue": {},
		"modelModifiers": {}
	}),
	emits: ["update:modelValue"],
	setup(__props) {
		const modelValue = useModel(__props, "modelValue");
		const normalizedOptions = computed(() => __props.options.map((option) => typeof option === "string" ? {
			text: option,
			value: option
		} : {
			text: option.text,
			value: option.value ?? option.text
		}));
		return (_ctx, _cache) => {
			return openBlock(), createBlock(unref(RadioGroup_default), {
				modelValue: modelValue.value,
				"onUpdate:modelValue": _cache[0] || (_cache[0] = ($event) => modelValue.value = $event),
				name: __props.id,
				orientation: "horizontal",
				class: "gap-4"
			}, {
				default: withCtx(() => [(openBlock(true), createElementBlock(Fragment, null, renderList(normalizedOptions.value, (option) => {
					return openBlock(), createElementBlock("div", {
						key: option.value,
						class: "flex items-center"
					}, [createVNode(unref(RadioGroupItem_default), {
						id: `${__props.id}-${option.value}`,
						value: option.value
					}, null, 8, ["id", "value"]), createBaseVNode("label", {
						for: `${__props.id}-${option.value}`,
						class: "ml-2 cursor-pointer"
					}, toDisplayString(option.text), 9, _hoisted_1$4)]);
				}), 128))]),
				_: 1
			}, 8, ["modelValue", "name"]);
		};
	}
});
// packages/design-system/src/components/knob/Knob.vue?vue&type=script&setup=true&lang.ts
var _hoisted_1$3 = [
	"tabindex",
	"aria-valuemin",
	"aria-valuemax",
	"aria-valuenow",
	"aria-disabled"
];
var _hoisted_2$1 = {
	viewBox: "0 0 32 32",
	class: "size-full rotate-[-225deg]"
};
var _hoisted_3$1 = ["stroke-dashoffset"];
// packages/design-system/src/components/knob/Knob.vue
var Knob_default = /* @__PURE__ */ defineComponent({
	__name: "Knob",
	props: /*@__PURE__*/ mergeModels({
		class: { type: [
			Boolean,
			null,
			String,
			Object,
			Array
		] },
		disabled: {
			type: Boolean,
			default: false
		},
		max: { default: 100 },
		min: { default: 0 },
		step: { default: 1 }
	}, {
		"modelValue": { required: true },
		"modelModifiers": {}
	}),
	emits: ["update:modelValue"],
	setup(__props) {
		const modelValue = useModel(__props, "modelValue");
		const root = useTemplateRef("root");
		const progress = computed(() => __props.max === __props.min ? 0 : (modelValue.value - __props.min) / (__props.max - __props.min));
		const dashOffset = computed(() => 75 * (1 - progress.value));
		function setValue(value) {
			if (__props.disabled) return;
			const stepped = __props.step ? Math.round((value - __props.min) / __props.step) * __props.step + __props.min : value;
			modelValue.value = Math.min(__props.max, Math.max(__props.min, stepped));
		}
		function updateFromPointer(event) {
			const bounds = root.value?.getBoundingClientRect();
			if (!bounds) return;
			const x = event.clientX - bounds.left - bounds.width / 2;
			const y = event.clientY - bounds.top - bounds.height / 2;
			const clockwise = (Math.atan2(y, x) * 180 / Math.PI + 225 + 360) % 360;
			const position = clockwise > 315 ? 0 : clockwise / 270;
			setValue(__props.min + position * (__props.max - __props.min));
		}
		function onPointerDown(event) {
			root.value?.setPointerCapture(event.pointerId);
			updateFromPointer(event);
		}
		function keyboardTarget(key) {
			switch (key) {
				case "ArrowUp":
				case "ArrowRight": return modelValue.value + __props.step;
				case "ArrowDown":
				case "ArrowLeft": return modelValue.value - __props.step;
				case "PageUp": return modelValue.value + 10 * __props.step;
				case "PageDown": return modelValue.value - 10 * __props.step;
				case "Home": return __props.min;
				case "End": return __props.max;
			}
		}
		function onKeydown(event) {
			const target = keyboardTarget(event.key);
			if (target === void 0) return;
			event.preventDefault();
			setValue(target);
		}
		return (_ctx, _cache) => {
			return openBlock(), createElementBlock("div", {
				ref_key: "root",
				ref: root,
				role: "slider",
				tabindex: __props.disabled ? -1 : 0,
				"aria-valuemin": __props.min,
				"aria-valuemax": __props.max,
				"aria-valuenow": modelValue.value,
				"aria-disabled": __props.disabled || void 0,
				class: normalizeClass(unref(cn)("size-12 cursor-pointer touch-none outline-none", __props.disabled && "cursor-not-allowed opacity-50", __props.class)),
				onKeydown,
				onPointerdown: onPointerDown,
				onPointermove: _cache[0] || (_cache[0] = (event) => root.value?.hasPointerCapture(event.pointerId) && updateFromPointer(event))
			}, [(openBlock(), createElementBlock("svg", _hoisted_2$1, [_cache[1] || (_cache[1] = createBaseVNode("circle", {
				"data-testid": "knob-track",
				cx: "16",
				cy: "16",
				r: "12",
				pathLength: "100",
				fill: "none",
				stroke: "currentColor",
				"stroke-width": "3",
				"stroke-dasharray": "75 25",
				class: "text-secondary"
			}, null, -1)), createBaseVNode("circle", {
				"data-testid": "knob-value",
				cx: "16",
				cy: "16",
				r: "12",
				pathLength: "100",
				fill: "none",
				stroke: "currentColor",
				"stroke-width": "3",
				"stroke-linecap": "round",
				"stroke-dasharray": "75 100",
				"stroke-dashoffset": dashOffset.value,
				class: "text-foreground"
			}, null, 8, _hoisted_3$1)]))], 42, _hoisted_1$3);
		};
	}
});
// src/components/common/InputKnob.vue?vue&type=script&setup=true&lang.ts
var _hoisted_1$2 = { class: "flex items-center gap-2" };
// src/components/common/InputKnob.vue
var InputKnob_default = /* @__PURE__ */ defineComponent({
	inheritAttrs: false,
	__name: "InputKnob",
	props: /*@__PURE__*/ mergeModels({
		ariaLabel: {},
		ariaLabelledby: {},
		disabled: { type: Boolean },
		max: {},
		min: {},
		step: {}
	}, {
		"modelValue": { required: true },
		"modelModifiers": {}
	}),
	emits: ["update:modelValue"],
	setup(__props) {
		const modelValue = useModel(__props, "modelValue");
		return (_ctx, _cache) => {
			return openBlock(), createElementBlock("div", _hoisted_1$2, [createVNode(unref(Knob_default), mergeProps({
				modelValue: modelValue.value,
				"onUpdate:modelValue": _cache[0] || (_cache[0] = ($event) => modelValue.value = $event),
				min: __props.min,
				max: __props.max,
				step: __props.step,
				disabled: __props.disabled,
				"aria-label": __props.ariaLabel,
				"aria-labelledby": __props.ariaLabelledby
			}, _ctx.$attrs), null, 16, [
				"modelValue",
				"min",
				"max",
				"step",
				"disabled",
				"aria-label",
				"aria-labelledby"
			]), createVNode(FormNumberField_default, {
				modelValue: modelValue.value,
				"onUpdate:modelValue": _cache[1] || (_cache[1] = ($event) => modelValue.value = $event),
				class: "w-32",
				"format-options": { maximumFractionDigits: 3 },
				min: __props.min,
				max: __props.max,
				step: __props.step,
				"step-snapping": __props.step !== 0,
				disabled: __props.disabled,
				"aria-label": __props.ariaLabel,
				"aria-labelledby": __props.ariaLabelledby
			}, null, 8, [
				"modelValue",
				"min",
				"max",
				"step",
				"step-snapping",
				"disabled",
				"aria-label",
				"aria-labelledby"
			])]);
		};
	}
});
// src/components/common/InputSlider.vue?vue&type=script&setup=true&lang.ts
var _hoisted_1$1 = { class: "flex items-center gap-2" };
// src/components/common/InputSlider.vue
var InputSlider_default = /* @__PURE__ */ defineComponent({
	inheritAttrs: false,
	__name: "InputSlider",
	props: {
		modelValue: {},
		min: {},
		max: {},
		step: {},
		disabled: { type: Boolean },
		ariaLabel: {},
		ariaLabelledby: {}
	},
	emits: ["update:modelValue"],
	setup(__props, { emit: __emit }) {
		const emit = __emit;
		return (_ctx, _cache) => {
			return openBlock(), createElementBlock("div", _hoisted_1$1, [createVNode(unref(Slider_default), mergeProps({
				"model-value": [__props.modelValue],
				class: "w-20",
				min: __props.min,
				max: __props.max,
				step: __props.step,
				disabled: __props.disabled,
				"aria-label": __props.ariaLabel,
				"aria-labelledby": __props.ariaLabelledby
			}, _ctx.$attrs, { "onUpdate:modelValue": _cache[0] || (_cache[0] = (value) => value && emit("update:modelValue", value[0])) }), null, 16, [
				"model-value",
				"min",
				"max",
				"step",
				"disabled",
				"aria-label",
				"aria-labelledby"
			]), createVNode(FormNumberField_default, {
				"model-value": __props.modelValue,
				class: "w-32",
				"format-options": { maximumFractionDigits: 3 },
				min: __props.min,
				max: __props.max,
				step: __props.step,
				"step-snapping": "",
				disabled: __props.disabled,
				"aria-label": __props.ariaLabel,
				"aria-labelledby": __props.ariaLabelledby,
				"onUpdate:modelValue": _cache[1] || (_cache[1] = (value) => emit("update:modelValue", value))
			}, null, 8, [
				"model-value",
				"min",
				"max",
				"step",
				"disabled",
				"aria-label",
				"aria-labelledby"
			])]);
		};
	}
});
// packages/shared-frontend-utils/src/networkUtil.ts
var VALID_STATUS_CODES = [
	200,
	201,
	301,
	302,
	307,
	308
];
var checkUrlReachable = async (url) => {
	try {
		const response = await axios.head(url);
		return VALID_STATUS_CODES.includes(response.status);
	} catch {
		return false;
	}
};
// src/utils/validationUtil.ts
var ValidationState = /* @__PURE__ */ function(ValidationState) {
	ValidationState["IDLE"] = "IDLE";
	ValidationState["LOADING"] = "LOADING";
	ValidationState["VALID"] = "VALID";
	ValidationState["INVALID"] = "INVALID";
	return ValidationState;
}({});
// src/components/common/UrlInput.vue
var UrlInput_default = /* @__PURE__ */ defineComponent({
	inheritAttrs: false,
	__name: "UrlInput",
	props: {
		modelValue: {},
		validateUrlFn: { type: Function },
		disabled: {
			type: Boolean,
			default: false
		}
	},
	emits: ["update:modelValue", "state-change"],
	setup(__props, { emit: __emit }) {
		const emit = __emit;
		const validationState = ref(ValidationState.IDLE);
		const validationIcon = computed(() => {
			switch (validationState.value) {
				case ValidationState.LOADING: return "icon-[lucide--loader-circle] animate-spin text-muted-foreground";
				case ValidationState.VALID: return "icon-[lucide--check] text-success";
				case ValidationState.INVALID: return "icon-[lucide--x] text-destructive";
				default: return;
			}
		});
		const cleanInput = (value) => value ? value.replace(/\s+/g, "") : "";
		const internalValue = ref(cleanInput(__props.modelValue));
		watch(() => __props.modelValue, async (newValue) => {
			internalValue.value = cleanInput(newValue);
			await validateUrl(newValue);
		});
		watch(validationState, (newState) => {
			emit("state-change", newState);
		});
		onMounted(async () => {
			await validateUrl(__props.modelValue);
		});
		const handleInput = (value) => {
			const cleaned = cleanInput(String(value ?? ""));
			internalValue.value = cleaned;
			validationState.value = ValidationState.IDLE;
		};
		const handleBlur = async () => {
			const input = cleanInput(internalValue.value);
			let normalizedUrl = input;
			try {
				normalizedUrl = new URL(input).toString();
			} catch {}
			emit("update:modelValue", normalizedUrl);
		};
		const defaultValidateUrl = async (url) => {
			if (!isValidUrl(url)) return false;
			try {
				return await checkUrlReachable(url);
			} catch {
				return false;
			}
		};
		const validateUrl = async (value) => {
			if (validationState.value === ValidationState.LOADING) return;
			const url = cleanInput(value);
			validationState.value = ValidationState.IDLE;
			if (!url) return;
			validationState.value = ValidationState.LOADING;
			try {
				const isValid = await (__props.validateUrlFn ?? defaultValidateUrl)(url);
				validationState.value = isValid ? ValidationState.VALID : ValidationState.INVALID;
			} catch {
				validationState.value = ValidationState.INVALID;
			}
		};
		return (_ctx, _cache) => {
			return openBlock(), createBlock(unref(InputGroup_default), null, {
				default: withCtx(() => [createVNode(unref(InputGroupInput_default), mergeProps({ "model-value": internalValue.value }, _ctx.$attrs, {
					disabled: __props.disabled,
					"aria-invalid": validationState.value === unref(ValidationState).INVALID,
					"onUpdate:modelValue": handleInput,
					onBlur: handleBlur
				}), null, 16, [
					"model-value",
					"disabled",
					"aria-invalid"
				]), withDirectives(createVNode(unref(InputGroupAddon_default), { align: "inline-end" }, {
					default: withCtx(() => [createVNode(unref(InputGroupButton_default), {
						size: "icon-sm",
						"aria-label": _ctx.$t("g.validate"),
						disabled: __props.disabled || validationState.value === unref(ValidationState).LOADING,
						"data-validation-state": validationState.value,
						onClick: _cache[0] || (_cache[0] = ($event) => validateUrl(__props.modelValue))
					}, {
						default: withCtx(() => [createBaseVNode("i", { class: normalizeClass(validationIcon.value) }, null, 2)]),
						_: 1
					}, 8, [
						"aria-label",
						"disabled",
						"data-validation-state"
					])]),
					_: 1
				}, 512), [[vShow, validationState.value !== unref(ValidationState).IDLE]])]),
				_: 1
			});
		};
	}
});
// src/components/common/FormItem.vue?vue&type=script&setup=true&lang.ts
var _hoisted_1 = { class: "flex min-h-8 items-center gap-2" };
var _hoisted_2 = { class: "flex grow items-center" };
var _hoisted_3 = ["id"];
var _hoisted_4 = { class: "flex justify-end" };
// src/components/common/FormItem.vue
var FormItem_default = /* @__PURE__ */ defineComponent({
	__name: "FormItem",
	props: /*@__PURE__*/ mergeModels({
		item: {},
		id: {},
		labelClass: {}
	}, {
		"formValue": {},
		"formValueModifiers": {}
	}),
	emits: ["update:formValue"],
	setup(__props) {
		const formValue = useModel(__props, "formValue");
		const props = __props;
		function getFormAttrs(item) {
			const attrs = { ...item.attrs };
			const inputType = item.type;
			if (typeof inputType === "function") attrs["renderFunction"] = () => inputType(props.item.name, (v) => formValue.value = v, formValue.value, item.attrs);
			switch (item.type) {
				case "combo":
				case "radio": {
					const options = typeof item.options === "function" ? item.options(formValue.value) : item.options;
					attrs["options"] = item.type === "combo" ? options?.map((option) => typeof option === "string" ? {
						name: option,
						value: option
					} : {
						name: option.text,
						value: option.value ?? option.text
					}) : options;
					attrs["class"] = "w-44";
					break;
				}
				case "text": attrs["class"] = "w-44";
			}
			return attrs;
		}
		function getFormComponent(item) {
			if (typeof item.type === "function") return CustomFormValue_default;
			switch (item.type) {
				case "boolean": return Switch_default;
				case "number": return FormNumberField_default;
				case "slider": return InputSlider_default;
				case "knob": return InputKnob_default;
				case "combo": return AppSingleSelect_default;
				case "radio": return FormRadioGroup_default;
				case "image": return FormImageUpload_default;
				case "color": return FormColorPicker_default;
				case "url": return UrlInput_default;
				case "backgroundImage": return BackgroundImageUpload_default;
				default: return Input_default;
			}
		}
		return (_ctx, _cache) => {
			return openBlock(), createElementBlock("div", _hoisted_1, [createBaseVNode("div", _hoisted_2, [createBaseVNode("span", {
				id: `${props.id}-label`,
				class: normalizeClass(["text-sm text-muted-foreground", props.labelClass])
			}, [
				renderSlot(_ctx.$slots, "name-prefix"),
				createTextVNode(" " + toDisplayString(props.item.name) + " ", 1),
				props.item.tooltip ? (openBlock(), createBlock(unref(Tooltip_default), { key: 0 }, {
					default: withCtx(() => [createVNode(unref(TooltipTrigger_default), { "as-child": "" }, {
						default: withCtx(() => [..._cache[1] || (_cache[1] = [createBaseVNode("i", { class: "icon-[lucide--info]" }, null, -1)])]),
						_: 1
					}), createVNode(unref(TooltipContent_default), null, {
						default: withCtx(() => [createTextVNode(toDisplayString(props.item.tooltip), 1)]),
						_: 1
					})]),
					_: 1
				})) : createCommentVNode("", true),
				renderSlot(_ctx.$slots, "name-suffix")
			], 10, _hoisted_3)]), createBaseVNode("div", _hoisted_4, [(openBlock(), createBlock(resolveDynamicComponent(markRaw(getFormComponent(props.item))), mergeProps({
				id: props.id,
				"model-value": formValue.value,
				"onUpdate:modelValue": _cache[0] || (_cache[0] = ($event) => formValue.value = $event),
				"aria-labelledby": `${props.id}-label`
			}, getFormAttrs(props.item)), null, 16, [
				"id",
				"model-value",
				"aria-labelledby"
			]))])]);
		};
	}
});
// src/stores/serverConfigStore.ts
var useServerConfigStore = defineStore("serverConfig", () => {
	const serverConfigById = ref({});
	const serverConfigs = computed(() => {
		return Object.values(serverConfigById.value);
	});
	const modifiedConfigs = computed(() => {
		return serverConfigs.value.filter((config) => {
			return config.initialValue !== config.value;
		});
	});
	const revertChanges = () => {
		for (const config of modifiedConfigs.value) config.value = config.initialValue;
	};
	const serverConfigsByCategory = computed(() => {
		const categories = /* @__PURE__ */ new Map();
		for (const config of serverConfigs.value) {
			const category = config.category?.[0] ?? "General";
			const configs = categories.get(category) ?? [];
			configs.push(config);
			categories.set(category, configs);
		}
		return Object.fromEntries(categories);
	});
	const serverConfigValues = computed(() => {
		return Object.fromEntries(serverConfigs.value.map((config) => {
			return [config.id, config.value === config.defaultValue || config.value === null || config.value === void 0 ? void 0 : config.value];
		}));
	});
	const launchArgs = computed(() => {
		const args = Object.assign({}, ...serverConfigs.value.map((config) => {
			if (config.value === config.defaultValue || config.value === null || config.value === void 0) return {};
			return config.getValue ? config.getValue(config.value) : { [config.id]: config.value };
		}));
		return Object.fromEntries(Object.entries(args).map(([key, value]) => {
			if (value === true) return [key, ""];
			return [key, value.toString()];
		}));
	});
	const commandLineArgs = computed(() => {
		return Object.entries(launchArgs.value).map(([key, value]) => [`--${key}`, value]).flat().filter((arg) => arg !== "").join(" ");
	});
	function loadServerConfig(configs, values) {
		for (const config of configs) {
			const value = values[config.id] ?? config.defaultValue;
			serverConfigById.value[config.id] = {
				...config,
				value,
				initialValue: value
			};
		}
	}
	return {
		serverConfigById,
		serverConfigs,
		modifiedConfigs,
		serverConfigsByCategory,
		serverConfigValues,
		launchArgs,
		commandLineArgs,
		revertChanges,
		loadServerConfig
	};
});
export { FormItem_default as n, useServerConfigStore as t };
