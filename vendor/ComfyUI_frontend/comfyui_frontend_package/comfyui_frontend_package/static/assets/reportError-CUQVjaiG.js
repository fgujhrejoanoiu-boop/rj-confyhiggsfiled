import "./rolldown-runtime-BRpiWFbD.js";
import { n as toError } from "./errorUtil-BGbSgWl-.js";
// packages/shared-frontend-utils/src/telemetry.ts
/**
* Marks the console line a reporter writes for every report. RUM collects
* `console.error` on its own, so `isRumErrorNoise` matches on this to drop the
* untagged console copy of a failure RUM already received tagged.
*/
var REPORTED_ERROR_PREFIX = "[Reported error]: ";
var EXTENSION_ERROR_MESSAGES = [
	"Invalid call to runtime.sendMessage(). Tab not found.",
	"[messaging] In this JS context, only one listener can be setup for",
	"Failed to execute 'readText' on 'Clipboard': Document is not focused."
];
var ERROR_MESSAGE_PREFIX = /^(?:Unhandled promise rejection:\s*)?(?:(?:NotAllowed)?Error:\s*)?$/;
function isThirdPartyErrorNoise(message) {
	if (!message) return false;
	return EXTENSION_ERROR_MESSAGES.some((known) => {
		const index = message.indexOf(known);
		return index >= 0 && ERROR_MESSAGE_PREFIX.test(message.slice(0, index));
	});
}
// packages/telemetry/src/redactTelemetryUrls.ts
/** Remove credentials, query strings, and fragments from URL-shaped text. */
function redactTelemetryUrls(text) {
	if (text.length > MAX_REDACTABLE_TEXT_LENGTH) return REDACTION_SENTINEL;
	const withoutBareMetadata = text.replace(BARE_METADATA_PATTERN, "");
	if (hasAmbiguousMetadata(text, withoutBareMetadata)) return REDACTION_SENTINEL;
	return withoutBareMetadata.replace(SPACED_QUERY_URL_PATTERN, redactUrlToken).replace(URL_TOKEN_PATTERN, redactUrlToken);
}
function hasAmbiguousMetadata(text, withoutBareMetadata) {
	return hasAmbiguousQuoteBoundary(withoutBareMetadata) || hasAmbiguousTail(withoutBareMetadata) || hasAmbiguousBareMetadataTail(text) || hasUnboundedRelativeQuery(withoutBareMetadata);
}
function hasAmbiguousQuoteBoundary(text) {
	for (const match of matchAllUrlTokens(text)) if (/[?#]/.test(match[0]) && text[match.index + match[0].length] === "'" && text[match.index - 1] !== "'" && !ORDINARY_QUOTE_CLOSE.test(text.slice(match.index + match[0].length + 1))) return true;
	return false;
}
function* matchAllUrlTokens(text) {
	yield* text.matchAll(SPACED_QUERY_URL_PATTERN);
	yield* text.matchAll(URL_TOKEN_PATTERN);
}
function hasAmbiguousTail(text) {
	const tokenStarts = urlTokenStartsWithOwnTail(text);
	const matchEndsByStart = /* @__PURE__ */ new Map();
	for (const match of matchAllUrlTokens(text)) {
		if (!/[?#]/.test(match[0])) continue;
		const end = match.index + match[0].length;
		const longestEnd = matchEndsByStart.get(match.index);
		if (longestEnd === void 0 || end > longestEnd) matchEndsByStart.set(match.index, end);
	}
	for (const end of matchEndsByStart.values()) if (isAmbiguousTail(text, end, findNextAtOrAfter(tokenStarts, end))) return true;
	return false;
}
function urlTokenStartsWithOwnTail(text) {
	const starts = [];
	for (const match of matchAllUrlTokens(text)) if (/[?#]/.test(match[0])) starts.push(match.index);
	return starts.sort((a, b) => a - b);
}
function hasAmbiguousBareMetadataTail(text) {
	const matches = [...text.matchAll(BARE_METADATA_PATTERN)];
	const scanLimits = [...matches.map((match) => match.index), ...urlTokenStartsWithOwnTail(text)].sort((a, b) => a - b);
	for (const match of matches) {
		const end = match.index + match[0].length;
		if (isAmbiguousTail(text, end, findNextAtOrAfter(scanLimits, end))) return true;
	}
	return false;
}
function findNextAtOrAfter(sortedPositions, position) {
	let low = 0;
	let high = sortedPositions.length;
	while (low < high) {
		const mid = low + high >>> 1;
		if (sortedPositions[mid] >= position) high = mid;
		else low = mid + 1;
	}
	return low < sortedPositions.length ? sortedPositions[low] : void 0;
}
function isAmbiguousTail(text, matchEnd, scanLimit) {
	const limit = scanLimit === void 0 ? text.length : scanLimit;
	let pos = matchEnd;
	while (pos < limit && !WHITESPACE_PATTERN.test(text[pos])) pos++;
	const tail = text.slice(matchEnd, pos);
	if (DANGLING_METADATA_PATTERN.test(tail) || UNQUOTED_CONTINUATION_PATTERN.test(tail)) return true;
	if (pos >= limit) return false;
	const quoteIndex = findNextQuoteIndex(text, pos, limit);
	const bound = quoteIndex === void 0 ? limit : quoteIndex;
	return DANGLING_METADATA_PATTERN.test(text.slice(pos, bound));
}
function findNextQuoteIndex(text, from, limit) {
	const quotePattern = /['"]/g;
	quotePattern.lastIndex = from;
	const match = quotePattern.exec(text);
	return match && match.index < limit ? match.index : void 0;
}
function hasUnboundedRelativeQuery(text) {
	for (const match of text.matchAll(RELATIVE_QUERY_OPENER_PATTERN)) if (isUnboundedQueryOpener(text, match.index + match[0].length)) return true;
	return false;
}
function isUnboundedQueryOpener(text, start) {
	let ampersands = 0;
	for (let pos = start; pos < text.length; pos++) {
		const character = text[pos];
		if (character === "=") return ampersands > RELATIVE_QUERY_KEY_PREFIX_LIMIT;
		if (character === "&") {
			ampersands++;
			continue;
		}
		if (QUERY_TAIL_TERMINATOR.test(character)) return false;
	}
	return false;
}
var MAX_REDACTABLE_TEXT_LENGTH = 16384;
var WHITESPACE_PATTERN = /\s/;
var ABSOLUTE_URL_HEAD = String.raw`(?:https?:)?\/\/[^\s"'<>?#]`;
var ABSOLUTE_URL_START = `${ABSOLUTE_URL_HEAD}+`;
var ROOT_RELATIVE_URL_HEAD = String.raw`(?<!\d)\/(?!\/|https?:\/\/)(?:[A-Z._~%-]|\d(?:[A-Z0-9._~%/-]|(?=[?#]))|(?=[?#]))[A-Z0-9._~%/-]`;
var ROOT_RELATIVE_URL_START = `${ROOT_RELATIVE_URL_HEAD}*`;
var WORD_OR_PATH_CHAR = `[A-Z0-9._~%/-]`;
var RELATIVE_WORD_CORE = /(?!\d+\/\d+[?#])[A-Z0-9_~%-]+(?:[./]+(?:[A-Z0-9_~%-]+|(?=[?#])))*/.source;
var RELATIVE_WORD_CORE_WITH_SEPARATOR = /(?!\d+\/\d+[?#])[A-Z0-9_~%-]+(?:[./]+[A-Z0-9_~%-]+)+/.source;
var RELATIVE_URL_START = `(?<!${WORD_OR_PATH_CHAR})${RELATIVE_WORD_CORE}`;
var RELATIVE_URL_START_WITH_SEPARATOR = `(?<!${WORD_OR_PATH_CHAR})${RELATIVE_WORD_CORE_WITH_SEPARATOR}`;
var URL_START_BOUNDED = `(?:${`${ABSOLUTE_URL_HEAD}{1,200}`}|${`${ROOT_RELATIVE_URL_HEAD}{0,200}`}|${RELATIVE_URL_START})`;
var QUOTE_IMMEDIATE_END = `\\s|$`;
var QUOTE_TRAILING_PUNCTUATION = /[)\]}.,;!:>]/.source;
var UNQUOTED_CONTINUATION_PATTERN = new RegExp(`'${QUOTE_TRAILING_PUNCTUATION}+(?!${QUOTE_IMMEDIATE_END}|'|${QUOTE_TRAILING_PUNCTUATION})`);
var METADATA_KEY_CHAR = `[^\\s"'<>?#=&]`;
var METADATA_KEY = `${METADATA_KEY_CHAR}+`;
var QUOTE_CLOSES_RUN = `${QUOTE_IMMEDIATE_END}|${QUOTE_TRAILING_PUNCTUATION}+(?:${QUOTE_IMMEDIATE_END}|'(?=${`(?:https?:)?\\/\\/|\\/[A-Z0-9._~%/-]*[?#]|${RELATIVE_WORD_CORE_WITH_SEPARATOR}#|${RELATIVE_WORD_CORE}[?#]${METADATA_KEY}=`}|${`[^\\n'<>]+'(?=${QUOTE_IMMEDIATE_END}|${QUOTE_TRAILING_PUNCTUATION})`}))`;
var ORDINARY_QUOTE_CLOSE = new RegExp(`^(?:${QUOTE_IMMEDIATE_END}|${QUOTE_TRAILING_PUNCTUATION}+(?:${QUOTE_IMMEDIATE_END}))`);
var URL_TOKEN_UNIT = `[^\\s"'<>]|'(?!(?:${QUOTE_CLOSES_RUN}))`;
var URL_TOKEN_REMAINDER = `(?:${URL_TOKEN_UNIT})*`;
var NONEMPTY_URL_TOKEN_REMAINDER = `(?:${URL_TOKEN_UNIT})+`;
var SPACED_QUERY_TAIL = `(?:${`[^\\n"'<>]|'(?!(?:${QUOTE_CLOSES_RUN}))`}){0,200}`;
var SPACED_QUERY_URL_PATTERN = new RegExp(`${URL_START_BOUNDED}\\?(?:${URL_TOKEN_UNIT}){0,200}\\s${SPACED_QUERY_TAIL}&${METADATA_KEY}=${URL_TOKEN_REMAINDER}`, "gi");
var RELATIVE_QUERY_KEY_PREFIX_LIMIT = 32;
var RELATIVE_QUERY_KEY_PREFIX = `(?:(?:${METADATA_KEY})?&){0,${RELATIVE_QUERY_KEY_PREFIX_LIMIT}}`;
var URL_TOKEN_PATTERN = new RegExp(`(?:${ABSOLUTE_URL_START}|${ROOT_RELATIVE_URL_START})${URL_TOKEN_REMAINDER}|${RELATIVE_URL_START}\\?${RELATIVE_QUERY_KEY_PREFIX}(?:${METADATA_KEY})?=${URL_TOKEN_REMAINDER}|${RELATIVE_URL_START_WITH_SEPARATOR}#${NONEMPTY_URL_TOKEN_REMAINDER}|${RELATIVE_URL_START}#${RELATIVE_QUERY_KEY_PREFIX}(?:${METADATA_KEY})?=${URL_TOKEN_REMAINDER}`, "gi");
var BARE_METADATA_PATTERN = new RegExp(`(?<!${WORD_OR_PATH_CHAR})[?#]${METADATA_KEY_CHAR}*(?:=|&)${URL_TOKEN_REMAINDER}(?:\\s${SPACED_QUERY_TAIL}&${METADATA_KEY}=${URL_TOKEN_REMAINDER})?`, "gi");
var QUERY_TAIL_TERMINATOR = /[\s"'<>?#]/;
var DANGLING_METADATA_PATTERN = new RegExp(`&${METADATA_KEY}=`);
var RELATIVE_QUERY_OPENER_PATTERN = new RegExp(`${RELATIVE_URL_START}[?#]`, "gi");
function redactUrlToken(token) {
	let redacted = "";
	let tokenStart = 0;
	const metadataMatch = token.search(/[?#]/);
	const metadataStart = metadataMatch === -1 ? token.length : metadataMatch;
	for (;;) {
		const boundary = findGluedUrlBoundary(token, tokenStart, metadataStart);
		if (!boundary) {
			redacted += redactSingleUrlToken(token.slice(tokenStart));
			break;
		}
		const { nextUrl, separator } = boundary;
		redacted += redactSingleUrlToken(token.slice(tokenStart, separator));
		redacted += token.slice(separator, nextUrl);
		tokenStart = nextUrl;
	}
	return redacted;
}
function redactSingleUrlToken(token) {
	const { core, trailing } = peelTrailingPunctuation(token);
	const clean = core.split(/[?#]/, 1)[0];
	const absolute = clean.match(/^((?:https?:)?\/\/)([^/]*)(.*)$/i);
	if (!absolute) return `${clean}${trailing}`;
	const [, prefix, authority, path] = absolute;
	const userInfoEnd = authority.lastIndexOf("@");
	return `${prefix}${authority.slice(userInfoEnd + 1)}${path}${trailing}`;
}
function findGluedUrlBoundary(token, tokenStart, metadataStart) {
	const urlStartPattern = /(?:https?:)?\/\//gi;
	urlStartPattern.lastIndex = tokenStart + 1;
	for (const match of token.matchAll(urlStartPattern)) {
		const nextUrl = match.index;
		if (nextUrl > metadataStart) return void 0;
		const separator = findSeparatorStart(token, nextUrl);
		if (match[0] !== "//" || separator < nextUrl || token[nextUrl - 1] === "/") return {
			separator: token[nextUrl - 1] === "/" ? nextUrl - 1 : separator,
			nextUrl
		};
	}
}
function findSeparatorStart(token, nextUrl) {
	let separator = nextUrl;
	while (separator > 0 && /[[\](){};,|']/.test(token[separator - 1])) separator--;
	return separator;
}
function peelTrailingPunctuation(token) {
	let trailing = "";
	const separatorSuffix = token.match(/[,;]+$/)?.[0] ?? "";
	if (separatorSuffix) {
		trailing = separatorSuffix;
		token = token.slice(0, -separatorSuffix.length);
	}
	const bracketSuffix = token.match(/[)\]]+$/)?.[0] ?? "";
	if (bracketSuffix) {
		const peelCount = countExcessClosingBrackets(token, bracketSuffix);
		if (peelCount) {
			trailing = token.slice(-peelCount) + trailing;
			token = token.slice(0, -peelCount);
		}
	}
	return {
		core: token,
		trailing
	};
}
function countExcessClosingBrackets(token, suffix) {
	const counts = {
		parens: countCharacter(token, ")") - countCharacter(token, "("),
		brackets: countCharacter(token, "]") - countCharacter(token, "[")
	};
	let count = 0;
	for (let index = suffix.length - 1; index >= 0; index--) {
		if (!consumeExcessClosingBracket(suffix[index], counts)) break;
		count++;
	}
	return count;
}
function countCharacter(text, target) {
	let count = 0;
	for (const character of text) if (character === target) count++;
	return count;
}
function consumeExcessClosingBracket(bracket, counts) {
	if (bracket === ")" && counts.parens > 0) {
		counts.parens--;
		return true;
	}
	if (bracket === "]" && counts.brackets > 0) {
		counts.brackets--;
		return true;
	}
	return false;
}
var REDACTION_SENTINEL = "[Redacted]";
var MAX_REDACTION_DEPTH = 32;
var MAX_REDACTION_NODES = 1e3;
/**
* Copy a telemetry payload with URL metadata removed from every reachable
* string.
*/
function redactTelemetryValues(values) {
	if (!values) return values;
	return redactPlainObject(values, {
		ancestors: /* @__PURE__ */ new WeakSet(),
		memo: /* @__PURE__ */ new WeakMap(),
		nodesRemaining: MAX_REDACTION_NODES
	}, 0);
}
function redactTelemetryError(error) {
	let source;
	if (error instanceof Error) source = error;
	else try {
		source = new Error(String(error));
	} catch {
		source = /* @__PURE__ */ new Error(REDACTION_SENTINEL);
	}
	return redactError(source, {
		ancestors: /* @__PURE__ */ new WeakSet(),
		memo: /* @__PURE__ */ new WeakMap(),
		nodesRemaining: MAX_REDACTION_NODES
	}, 0);
}
function redactValue(value, context, depth = 0) {
	if (typeof value === "string") return redactTelemetryUrls(value);
	if (typeof value === "function") return REDACTION_SENTINEL;
	if (typeof value !== "object" || value === null) return value;
	const guarded = guardedRedactionValue(value, context, depth);
	if (guarded) return guarded.value;
	return redactClassifiedValue(classifyObject(value), value, context, depth);
}
function redactClassifiedValue(classification, value, context, depth) {
	switch (classification.kind) {
		case "error": return redactError(classification.value, context, depth);
		case "array": return redactArray(classification.value, context, depth);
		case "url": return redactTelemetryUrls(classification.value.href);
		case "plain": return redactPlainObject(value, context, depth);
		case "other":
		case "unsafe": return REDACTION_SENTINEL;
	}
}
function guardedRedactionValue(value, context, depth) {
	if (context.ancestors.has(value)) return { value: "[Circular]" };
	if (context.memo.has(value)) return { value: context.memo.get(value) };
	if (depth >= MAX_REDACTION_DEPTH || context.nodesRemaining-- <= 0) return { value: REDACTION_SENTINEL };
}
function redactArray(value, context, depth) {
	const output = [];
	output.length = value.length;
	context.memo.set(value, output);
	context.ancestors.add(value);
	try {
		const entries = ownDataEntries(value);
		if (!entries) return [REDACTION_SENTINEL];
		for (const [key, nested] of entries) {
			if (!isArrayIndex(key, value.length)) continue;
			output[Number(key)] = redactValue(nested, context, depth + 1);
		}
		return output;
	} finally {
		context.ancestors.delete(value);
	}
}
function isArrayIndex(key, length) {
	const index = Number(key);
	return Number.isInteger(index) && index >= 0 && index < length && `${index}` === key;
}
function redactPlainObject(value, context, depth) {
	const entries = ownDataEntries(value);
	if (!entries) return { redaction: REDACTION_SENTINEL };
	const output = Object.create(null);
	context.memo.set(value, output);
	context.ancestors.add(value);
	try {
		const redactedKeys = assignUniqueRedactedKeys(entries.map(([key]) => redactTelemetryUrls(key)));
		for (let index = 0; index < entries.length; index++) Object.defineProperty(output, redactedKeys[index], {
			configurable: true,
			enumerable: true,
			value: redactValue(entries[index][1], context, depth + 1),
			writable: true
		});
		return output;
	} finally {
		context.ancestors.delete(value);
	}
}
function assignUniqueRedactedKeys(bases) {
	const reserved = new Set(bases);
	const seenBase = /* @__PURE__ */ new Set();
	const nextSuffix = /* @__PURE__ */ new Map();
	return bases.map((base) => {
		if (!seenBase.has(base)) {
			seenBase.add(base);
			return base;
		}
		let suffix = nextSuffix.get(base) ?? 2;
		let candidate = `${base}~${suffix}`;
		while (reserved.has(candidate)) {
			suffix++;
			candidate = `${base}~${suffix}`;
		}
		reserved.add(candidate);
		nextSuffix.set(base, suffix + 1);
		return candidate;
	});
}
function classifyObject(value) {
	try {
		if (value instanceof Error) return {
			kind: "error",
			value
		};
		if (value instanceof URL) return {
			kind: "url",
			value
		};
		if (Array.isArray(value)) return {
			kind: "array",
			value
		};
		const prototype = Object.getPrototypeOf(value);
		return prototype === Object.prototype || prototype === null ? { kind: "plain" } : { kind: "other" };
	} catch {
		return { kind: "unsafe" };
	}
}
function ownDataEntries(value) {
	try {
		return Object.entries(Object.getOwnPropertyDescriptors(value)).filter(([, descriptor]) => descriptor.enumerable && "value" in descriptor).map(([key, descriptor]) => [key, descriptor.value]);
	} catch {
		return null;
	}
}
function redactError(source, context, depth) {
	const properties = ownDataProperties(source);
	if (!properties) return /* @__PURE__ */ new Error(REDACTION_SENTINEL);
	const message = readErrorString(source, properties, "message");
	const redactedMessage = message === void 0 ? "" : redactTelemetryUrls(message);
	const output = new Error(redactedMessage);
	context.memo.set(source, output);
	context.ancestors.add(source);
	try {
		if ("cause" in properties) output.cause = redactValue(properties.cause, context, depth + 1);
		const name = readErrorString(source, properties, "name");
		if (name !== void 0) output.name = redactTelemetryUrls(name);
		const stack = readErrorString(source, properties, "stack");
		output.stack = stack === void 0 ? void 0 : redactTelemetryUrls(stack);
		return output;
	} finally {
		context.ancestors.delete(source);
	}
}
function readErrorString(source, properties, key) {
	if (typeof properties[key] === "string") return properties[key];
	try {
		const ownDescriptor = Object.getOwnPropertyDescriptor(source, key);
		if (ownDescriptor) return readOwnDescriptor(source, key, ownDescriptor);
		return readInheritedString(source, key);
	} catch {
		return;
	}
}
function readOwnDescriptor(source, key, descriptor) {
	if (!("value" in descriptor)) return readAccessor(source, key, descriptor);
	return descriptor.value === void 0 ? void 0 : REDACTION_SENTINEL;
}
function readInheritedString(source, key) {
	let prototype = Object.getPrototypeOf(source);
	while (prototype) {
		const descriptor = Object.getOwnPropertyDescriptor(prototype, key);
		if (descriptor) {
			if (!("value" in descriptor)) return readAccessor(source, key, descriptor);
			return typeof descriptor.value === "string" ? descriptor.value : REDACTION_SENTINEL;
		}
		prototype = Object.getPrototypeOf(prototype);
	}
}
var NATIVE_STACK_GETTER = Object.getOwnPropertyDescriptor(/* @__PURE__ */ new Error(), "stack")?.get;
function hasCustomStackFormatter() {
	let current = Error;
	while (current) {
		const descriptor = Object.getOwnPropertyDescriptor(current, "prepareStackTrace");
		if (descriptor) return !("value" in descriptor) || descriptor.value !== void 0;
		current = Object.getPrototypeOf(current);
	}
	return false;
}
function hasUnsafeStackHeader(value, key) {
	let current = value;
	while (current) {
		const descriptor = Object.getOwnPropertyDescriptor(current, key);
		if (descriptor) return !("value" in descriptor) || descriptor.value !== void 0 && typeof descriptor.value !== "string";
		current = Object.getPrototypeOf(current);
	}
	return false;
}
function readAccessor(source, key, descriptor) {
	if (key !== "stack" || !descriptor.get || descriptor.get !== NATIVE_STACK_GETTER || hasUnsafeStackHeader(source, "message") || hasUnsafeStackHeader(source, "name") || hasCustomStackFormatter()) return REDACTION_SENTINEL;
	const stack = Reflect.apply(descriptor.get, source, []);
	return typeof stack === "string" ? stack : REDACTION_SENTINEL;
}
function ownDataProperties(value) {
	try {
		return Object.fromEntries(Object.entries(Object.getOwnPropertyDescriptors(value)).filter(([, descriptor]) => "value" in descriptor).map(([key, descriptor]) => [key, descriptor.value]));
	} catch {
		return null;
	}
}
// packages/telemetry/src/rumContext.ts
var DATADOG_ENV_BY_HOSTNAME = /* @__PURE__ */ new Map([
	["cloud.comfy.org", "prod-v2"],
	["stagingcloud.comfy.org", "stg-v2"],
	["testcloud.comfy.org", "test-v2"]
]);
/** The Datadog deploy environment for a hostname, or `undefined` when untracked. */
function resolveDeployEnv(hostname = window.location.hostname) {
	return DATADOG_ENV_BY_HOSTNAME.get(hostname) ?? (hostname.endsWith(".testenvs.comfy.org") ? "test-v2" : void 0);
}
/** The RUM SDK once the cloud entry installed it; `undefined` off cloud. */
function getDatadogRum() {}
// packages/telemetry/src/reportError.ts
var dependencies;
function configureErrorReporter(next) {
	dependencies = next;
}
var NO_DELIVERY = {
	sentry: false,
	datadog: false,
	desktop: false
};
var pendingReports = [];
var MAX_PENDING_REPORTS = 25;
var reportedErrors = /* @__PURE__ */ new WeakSet();
var sentryErrorTypesDeliveredOnce = /* @__PURE__ */ new Set();
function markErrorReported(error) {
	reportedErrors.add(error);
}
var definedEntriesOf = (values) => Object.fromEntries(Object.entries(values ?? {}).filter((entry) => entry[1] !== void 0));
var RESERVED_TAG_KEYS = /* @__PURE__ */ new Set([
	"error_type",
	"level",
	"surface",
	"bucket"
]);
var dispatching = false;
var definedTagsOf = (tags) => Object.fromEntries(Object.entries(tags ?? {}).filter((entry) => {
	const [key, value] = entry;
	return !RESERVED_TAG_KEYS.has(key) && (typeof value === "string" || typeof value === "number" || typeof value === "boolean");
}));
function desktopExceptionSink() {
	if (!dependencies?.isHostTelemetryEnabled()) return;
	const telemetry = dependencies.getDesktopTelemetry();
	if (!telemetry || typeof telemetry !== "object") return;
	if (!("captureException" in telemetry)) return;
	const capture = telemetry.captureException;
	if (typeof capture !== "function") return;
	return (error, properties) => {
		Reflect.apply(capture, telemetry, [error, properties]);
	};
}
function dispatchToDesktop(error, errorType, surface, tags, level) {
	try {
		const capture = desktopExceptionSink();
		if (!capture) return false;
		capture({
			message: error.message,
			...error.stack ? { stack: error.stack } : {}
		}, {
			...tags,
			error_type: errorType,
			surface,
			...level ? { level } : {}
		});
		return true;
	} catch (reporterFailure) {
		console.error("[reportError] Desktop delivery failed", reporterFailure, error);
		return false;
	}
}
function dispatchToSentry(error, errorType, surface, tags, context, level, fingerprint) {
	if (!dependencies) return false;
	try {
		dependencies.captureException(error, {
			tags: {
				...tags,
				error_type: errorType,
				surface
			},
			extra: context,
			level,
			...fingerprint ? { fingerprint } : {}
		});
		return true;
	} catch (reporterFailure) {
		console.error("[reportError] Sentry delivery failed", reporterFailure, error);
		return false;
	}
}
function dispatchToDatadog(datadogRum, error, errorType, surface, tags, context, level) {
	try {
		const redactedCause = redactTelemetryValues({ cause: error.cause })?.cause;
		const datadogError = Object.assign(new Error(error.message), error, {
			name: errorType,
			stack: error.stack,
			cause: redactedCause
		});
		datadogRum.addError(datadogError, {
			...context,
			...tags,
			error_type: errorType,
			surface,
			...level ? { level } : {}
		});
		return true;
	} catch (reporterFailure) {
		console.error("[reportError] Datadog delivery failed", reporterFailure, error);
		return false;
	}
}
function isSentryDeliverySatisfied(errorType, sentryMode) {
	if (sentryMode === "never") return true;
	return sentryMode === "once_per_page" && sentryErrorTypesDeliveredOnce.has(errorType);
}
function dispatch(error, options, alreadyDelivered = NO_DELIVERY) {
	const { errorType, surface, level, fingerprint, sentryMode = "always" } = options;
	const context = definedEntriesOf(options.context);
	const tags = { ...definedTagsOf(options.tags) };
	const sentryDeliverySatisfied = isSentryDeliverySatisfied(errorType, sentryMode);
	const sentryLive = !alreadyDelivered.sentry && !sentryDeliverySatisfied && dependencies?.isSentryEnabled();
	const datadogRum = alreadyDelivered.datadog ? void 0 : void 0;
	let sentryDelivered = alreadyDelivered.sentry || sentryDeliverySatisfied;
	let datadogDelivered = alreadyDelivered.datadog;
	dispatching = true;
	try {
		if (sentryLive) {
			sentryDelivered = dispatchToSentry(error, errorType, surface, tags, context, level, fingerprint);
			if (sentryDelivered && sentryMode === "once_per_page") sentryErrorTypesDeliveredOnce.add(errorType);
		}
		if (datadogRum) datadogDelivered = dispatchToDatadog(datadogRum, error, errorType, surface, tags, context, level);
	} finally {
		dispatching = false;
	}
	const desktopDelivered = alreadyDelivered.desktop || dispatchToDesktop(error, errorType, surface, tags, level);
	return {
		sentry: sentryDelivered,
		datadog: datadogDelivered,
		desktop: desktopDelivered
	};
}
function enqueuePendingReport(report) {
	if (pendingReports.length < MAX_PENDING_REPORTS) pendingReports.push(report);
}
function isPending(delivered, { sentryMode = "always" }) {
	if (dependencies?.isCloud()) return !delivered.sentry || !delivered.datadog;
	if (sentryMode === "never") return !delivered.datadog && !delivered.desktop;
	return !delivered.sentry && !delivered.datadog && !delivered.desktop;
}
function hasLiveSink() {
	try {
		return dependencies?.isSentryEnabled() || !!desktopExceptionSink();
	} catch (probeFailure) {
		console.error("[reportError] sink probe failed", probeFailure);
		return false;
	}
}
function flushErrorReports() {
	if (!pendingReports.length) return;
	if (!hasLiveSink()) return;
	const drained = pendingReports.splice(0, pendingReports.length);
	for (const report of drained) {
		const { error, options } = report;
		try {
			const delivered = dispatch(error, options, report.delivered);
			if (isPending(delivered, options)) enqueuePendingReport({
				error,
				options,
				delivered
			});
		} catch (reporterFailure) {
			enqueuePendingReport(report);
			console.error("[reportError] failed to flush", reporterFailure, error);
		}
	}
}
function logReport(cause, options, suffix = "") {
	if (options.logToConsole === false) return;
	(options.level === "warning" ? console.warn : console.error)(`${REPORTED_ERROR_PREFIX}${options.errorType}${suffix}`, cause);
}
function reportError(cause, options) {
	try {
		if (cause instanceof Error && reportedErrors.has(cause)) return;
		if (dispatching) {
			logReport(cause, options, " (suppressed: raised while reporting)");
			return;
		}
		logReport(cause, options);
		flushErrorReports();
		const error = toError(cause);
		const delivered = dispatch(error, options);
		if (isPending(delivered, options)) enqueuePendingReport({
			error,
			options,
			delivered
		});
	} catch (reporterFailure) {
		console.error("[reportError] failed to report", reporterFailure, cause);
	}
}
export { getDatadogRum as a, redactTelemetryError as c, isThirdPartyErrorNoise as d, reportError as i, redactTelemetryUrls as l, flushErrorReports as n, resolveDeployEnv as o, markErrorReported as r, REDACTION_SENTINEL as s, configureErrorReporter as t, redactTelemetryValues as u };
