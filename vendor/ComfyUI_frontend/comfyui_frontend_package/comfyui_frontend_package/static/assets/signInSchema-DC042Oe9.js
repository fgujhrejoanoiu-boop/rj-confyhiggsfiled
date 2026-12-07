import "./rolldown-runtime-BRpiWFbD.js";
import { P as computed } from "./vendor-vue-core-xxWoVcO6.js";
import { S as object, T as string } from "./vendor-zod-D92eNrQO.js";
import { f as t } from "./i18n-OvyeX6hR.js";
import { t as toTypedSchema } from "./zodTypedSchema-DTzQct9j.js";
// packages/account-core/src/signInSchemas.ts
/**
* The one password policy, shared by the schema and by the live checklist
* sign-up forms show while the field is being typed.
*/
var PASSWORD_RULES = {
	minLength: 8,
	maxLength: 32,
	uppercase: /[A-Z]/,
	lowercase: /[a-z]/,
	number: /\d/,
	special: /[^A-Za-z0-9]/
};
function passwordRuleChecks(password) {
	return {
		length: password.length >= PASSWORD_RULES.minLength && password.length <= PASSWORD_RULES.maxLength,
		uppercase: PASSWORD_RULES.uppercase.test(password),
		lowercase: PASSWORD_RULES.lowercase.test(password),
		number: PASSWORD_RULES.number.test(password),
		special: PASSWORD_RULES.special.test(password)
	};
}
/**
* Builds the auth validation schemas with the host's own translator, so the
* rules live once while each host keeps its i18n system. Messages resolve
* eagerly at build time, so a locale switch requires rebuilding the schemas.
*/
function createAuthSchemas(t) {
	const apiKeySchema = object({ apiKey: string().trim().startsWith("comfyui-", t("validation.prefix", { prefix: "comfyui-" })).length(72, t("validation.length", { length: 72 })) });
	const signInSchema = object({
		email: string().email(t("validation.invalidEmail")).min(1, t("validation.required")),
		password: string().min(1, t("validation.required"))
	});
	const passwordSchema = object({
		password: string().min(PASSWORD_RULES.minLength, t("validation.minLength", { length: PASSWORD_RULES.minLength })).max(PASSWORD_RULES.maxLength, t("validation.maxLength", { length: PASSWORD_RULES.maxLength })).regex(PASSWORD_RULES.uppercase, t("validation.password.uppercase")).regex(PASSWORD_RULES.lowercase, t("validation.password.lowercase")).regex(PASSWORD_RULES.number, t("validation.password.number")).regex(PASSWORD_RULES.special, t("validation.password.special")),
		confirmPassword: string().min(1, t("validation.required"))
	});
	return {
		apiKeySchema,
		signInSchema,
		updatePasswordSchema: passwordSchema.refine((data) => data.password === data.confirmPassword, {
			message: t("validation.password.match"),
			path: ["confirmPassword"]
		}),
		signUpSchema: passwordSchema.extend({ email: string().email(t("validation.invalidEmail")).min(1, t("validation.required")) }).refine((data) => data.password === data.confirmPassword, {
			message: t("validation.password.match"),
			path: ["confirmPassword"]
		})
	};
}
// src/schemas/signInSchema.ts
var authSchemas = computed(() => createAuthSchemas(t));
var apiKeySchema = toTypedSchema(() => authSchemas.value.apiKeySchema);
var signInSchema = toTypedSchema(() => authSchemas.value.signInSchema);
var updatePasswordSchema = toTypedSchema(() => authSchemas.value.updatePasswordSchema);
var signUpSchema = toTypedSchema(() => authSchemas.value.signUpSchema);
export { passwordRuleChecks as a, updatePasswordSchema as i, signInSchema as n, signUpSchema as r, apiKeySchema as t };
