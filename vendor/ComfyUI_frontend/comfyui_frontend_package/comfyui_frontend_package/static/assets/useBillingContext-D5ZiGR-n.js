import { a as __toESM, i as __require, t as __commonJSMin } from "./rolldown-runtime-BRpiWFbD.js";
import { i as reportError, o as resolveDeployEnv } from "./reportError-CUQVjaiG.js";
import { t as useWorkspaceBillingStateStore } from "./workspaceBillingStateStore-DPYQZ0_L.js";
import { t as useErrorHandling } from "./useErrorHandling-ZZUipK13.js";
import { f as t } from "./i18n-OvyeX6hR.js";
import { n as useRemoteConfigStore } from "./remoteConfigStore-ClYoBq9k.js";
import { At as effectScope, Bt as shallowRef, It as readonly, Lt as ref, P as computed, Pt as onScopeDispose, St as watch, Wt as toValue, d as defineStore, jt as getCurrentScope, m as storeToRefs } from "./vendor-vue-core-xxWoVcO6.js";
import { Hr as createSharedComposable, Xr as until, ur as useEventListener } from "./vendor-reka-ui-CdjMsLQH.js";
import { r as KEY_TO_TIER, s as getTierFeatures } from "./tierPricing-AAuYylEq.js";
import { n as useApp } from "./appInstance-r1LPhlrK.js";
import { r as formatCredits } from "./creditsUtil-j6J0cDdw.js";
import { O as unknown, S as object, T as string, a as _enum, l as array, v as literal, w as record, x as number, y as looseObject } from "./vendor-zod-D92eNrQO.js";
import { On as registerBadgeRowsProvider, gr as useThemeStore, qn as useWidgetValueStore, sr as widgetId, t as LiteGraph } from "./litegraph-CwPlehmj.js";
import { i as useNodeDefStore, l as NodeBadgeMode } from "./nodeDefStore-Co79OQLa.js";
import { Ct as LGraphEventMode, D as mapUniqueNodes, Gt as graphScopeOf, Jt as useLinkStore, w as isSubgraphNode } from "./graphTraversalUtil-DQ0GPUCP.js";
import { t as useSettingStore } from "./settingStore-BaLbTeox.js";
import { _ as onBillingRefresh, a as getCheckoutJourneyPaymentIntentSource, b as refreshBilling, d as isContractIdentifier, f as billingIntentPath, g as registerRefreshOnReturn, h as reserveBillingTab, i as getActiveCheckoutJourney, m as openBillingUrl, n as clearCheckoutJourney, p as isBillingSource, r as createJourneyId, v as provideCheckoutOperationReader, y as readCheckoutOperation } from "./checkoutJourney-DZjESAj8.js";
import { t as useWorkspaceIdentity } from "./workspaceIdentity-BwPVoJEf.js";
import { N as webSessionRequests, _ as fetchWithRetry } from "./api-DTnuz4nY.js";
import { t as useToast } from "./toastStore-CzWiSO09.js";
import { _ as getBillingWebUrl, c as getComfyCloudBaseUrl, t as useFeatureFlags } from "./useFeatureFlags-C-Rah0yy.js";
import { $ as zBillingOpReceiptPlan, $t as zPreviewPlanInfo, Dt as zGetBillingPlansResponse, Et as zGetBillingEventsResponse, G as zBillingBalanceResponse, Gt as zListSavedPaymentMethodsResponse, J as zBillingCapabilityRolloutDefaults, K as zBillingCapabilities, Lt as zInteractiveTopupRequest, Q as zBillingOpChargeReason, W as zAutoTopUpMemberView, Xt as zPaymentPortalResponse, Y as zBillingCapabilityScope, Z as zBillingOpChargeBreakdown, Zt as zPlanFeatureItem, bn as zTopupPurchase, dt as zCreateTopupPurchaseRequest, en as zPreviewSubscribeRequest, et as zBillingOpStatusResponse, fn as zSubscribeRequest, ft as zCreateTopupRequest, gn as zSubscriptionTier, hn as zSubscriptionPaymentRecovery, it as zCancelSubscriptionResponse2, lt as zCreateTopupCheckoutRequest, mn as zSubscriptionDiscount, n as zAcceptedAutoTopUpSettings, on as zResubscribeResponse, pn as zSubscribeResponse, pt as zCreateTopupResponse, q as zBillingCapabilitiesResponse, rt as zCancelBillingOpResponse, tn as zPreviewSubscribeResponse, tt as zBillingStatusResponse, ut as zCreateTopupCheckoutResponse, wt as zErrorResponse, xn as zTopupQuoteResponse, yn as zTopUpPurchaseAmount } from "./requestTimeout-GIQqyddr.js";
import { a as provideBillingSdkStore, c as readOnRail, l as billingApi, o as useBillingReadRail, s as sessionEndedReporting, t as useBillingCapabilities } from "./useBillingCapabilities-Bg_ipG6r.js";
import { t as useCurrentUser } from "./useCurrentUser-DZl2tIO8.js";
import { n as useTelemetry } from "./src-lQcnQeYD.js";
import { k as WorkspaceApiError, n as useWorkspaceAuthStore, x as ingestApiUrl } from "./teamWorkspaceStore-CSah9ulw.js";
import { t as AuthStoreError } from "./authStore-DmAXxuET.js";
import { n as BILLING_CHECKOUT_FRICTION_TELEMETRY_EVENT, r as BILLING_OPERATION_TELEMETRY_EVENT } from "./telemetry-9npY_Iva.js";
import { Q as useSettingsDialog } from "./dialogService-BYfPDCyq.js";
import { n as safeSessionStorage } from "./safeStorage-BBAnGJwN.js";
import { t as useDialogStore } from "./dialogStore-Ddforclw.js";
import { n as useCloudWebSessionStore } from "./cloudWebSessionStore-CEd_r6v0.js";
// node_modules/.pnpm/es-toolkit@1.49.0/node_modules/es-toolkit/dist/function/memoize.mjs
/**
* Creates a memoized version of the provided function. The memoized function caches
* results based on the argument it receives, so if the same argument is passed again,
* it returns the cached result instead of recomputing it.
*
* This function works with functions that take zero or just one argument. If your function
* originally takes multiple arguments, you should refactor it to take a single object or array
* that combines those arguments.
*
* If the argument is not primitive (e.g., arrays or objects), provide a
* `getCacheKey` function to generate a unique cache key for proper caching.
*
* @template F - The type of the function to be memoized.
* @param fn - The function to be memoized. It should accept a single argument and return a value.
* @param [options={}] - Optional configuration for the memoization.
* @param [options.cache] - The cache object used to store results. Defaults to a new `Map`.
* @param [options.getCacheKey] - An optional function to generate a unique cache key for each argument.
*
* @returns The memoized function with an additional `cache` property that exposes the internal cache.
*
* @example
* // Example using the default cache
* const add = (x: number) => x + 10;
* const memoizedAdd = memoize(add);
*
* console.log(memoizedAdd(5)); // 15
* console.log(memoizedAdd(5)); // 15 (cached result)
* console.log(memoizedAdd.cache.size); // 1
*
* @example
* // Example using a custom resolver
* const sum = (arr: number[]) => arr.reduce((x, y) => x + y, 0);
* const memoizedSum = memoize(sum, { getCacheKey: (arr: number[]) => arr.join(',') });
* console.log(memoizedSum([1, 2])); // 3
* console.log(memoizedSum([1, 2])); // 3 (cached result)
* console.log(memoizedSum.cache.size); // 1
*
* @example
* // Example using a custom cache implementation
* class CustomCache<K, T> implements MemoizeCache<K, T> {
*   private cache = new Map<K, T>();
*
*   set(key: K, value: T): void {
*     this.cache.set(key, value);
*   }
*
*   get(key: K): T | undefined {
*     return this.cache.get(key);
*   }
*
*   has(key: K): boolean {
*     return this.cache.has(key);
*   }
*
*   delete(key: K): boolean {
*     return this.cache.delete(key);
*   }
*
*   clear(): void {
*     this.cache.clear();
*   }
*
*   get size(): number {
*     return this.cache.size;
*   }
* }
* const customCache = new CustomCache<string, number>();
* const memoizedSumWithCustomCache = memoize(sum, { cache: customCache });
* console.log(memoizedSumWithCustomCache([1, 2])); // 3
* console.log(memoizedSumWithCustomCache([1, 2])); // 3 (cached result)
* console.log(memoizedSumWithCustomCache.cache.size); // 1
*/
function memoize(fn, options = {}) {
	const { cache = /* @__PURE__ */ new Map(), getCacheKey } = options;
	const memoizedFn = function(arg) {
		const key = getCacheKey ? getCacheKey(arg) : arg;
		if (cache.has(key)) return cache.get(key);
		const result = fn.call(this, arg);
		cache.set(key, result);
		return result;
	};
	memoizedFn.cache = cache;
	return memoizedFn;
}
// packages/shared-frontend-utils/src/nodePricing.ts
var import_jsonata = /* @__PURE__ */ __toESM((/* @__PURE__ */ __commonJSMin(((exports, module) => {
	(function(f) {
		if (typeof exports === "object" && typeof module !== "undefined") module.exports = f();
		else if (typeof define === "function" && define.amd) define([], f);
		else {
			var g;
			if (typeof window !== "undefined") g = window;
			else if (typeof global !== "undefined") g = global;
			else if (typeof self !== "undefined") g = self;
			else g = this;
			g.jsonata = f();
		}
	})(function() {
		return (function() {
			function r(e, n, t) {
				function o(i, f) {
					if (!n[i]) {
						if (!e[i]) {
							var c = "function" == typeof __require && __require;
							if (!f && c) return c(i, !0);
							if (u) return u(i, !0);
							var a = /* @__PURE__ */ new Error("Cannot find module '" + i + "'");
							throw a.code = "MODULE_NOT_FOUND", a;
						}
						var p = n[i] = { exports: {} };
						e[i][0].call(p.exports, function(r) {
							var n = e[i][1][r];
							return o(n || r);
						}, p, p.exports, r, e, n, t);
					}
					return n[i].exports;
				}
				for (var u = "function" == typeof __require && __require, i = 0; i < t.length; i++) o(t[i]);
				return o;
			}
			return r;
		})()({
			1: [function(require, module, exports) {
				/**
				* © Copyright IBM Corp. 2018 All Rights Reserved
				*   Project name: JSONata
				*   This project is licensed under the MIT License, see LICENSE
				*/
				const utils = require("./utils");
				module.exports = (function() {
					"use strict";
					const stringToArray = utils.stringToArray;
					const few = [
						"Zero",
						"One",
						"Two",
						"Three",
						"Four",
						"Five",
						"Six",
						"Seven",
						"Eight",
						"Nine",
						"Ten",
						"Eleven",
						"Twelve",
						"Thirteen",
						"Fourteen",
						"Fifteen",
						"Sixteen",
						"Seventeen",
						"Eighteen",
						"Nineteen"
					];
					const ordinals = [
						"Zeroth",
						"First",
						"Second",
						"Third",
						"Fourth",
						"Fifth",
						"Sixth",
						"Seventh",
						"Eighth",
						"Ninth",
						"Tenth",
						"Eleventh",
						"Twelfth",
						"Thirteenth",
						"Fourteenth",
						"Fifteenth",
						"Sixteenth",
						"Seventeenth",
						"Eighteenth",
						"Nineteenth"
					];
					const decades = [
						"Twenty",
						"Thirty",
						"Forty",
						"Fifty",
						"Sixty",
						"Seventy",
						"Eighty",
						"Ninety",
						"Hundred"
					];
					const magnitudes = [
						"Thousand",
						"Million",
						"Billion",
						"Trillion"
					];
					/**
					* converts a number into english words
					* @param {string} value - the value to format
					* @param {boolean} ordinal - ordinal or cardinal form
					* @returns {string} - representation in words
					*/
					function numberToWords(value, ordinal) {
						var lookup = function(num, prev, ord) {
							var words = "";
							if (num <= 19) words = (prev ? " and " : "") + (ord ? ordinals[num] : few[num]);
							else if (num < 100) {
								const tens = Math.floor(num / 10);
								const remainder = num % 10;
								words = (prev ? " and " : "") + decades[tens - 2];
								if (remainder > 0) words += "-" + lookup(remainder, false, ord);
								else if (ord) words = words.substring(0, words.length - 1) + "ieth";
							} else if (num < 1e3) {
								const hundreds = Math.floor(num / 100);
								const remainder = num % 100;
								words = (prev ? ", " : "") + few[hundreds] + " Hundred";
								if (remainder > 0) words += lookup(remainder, true, ord);
								else if (ord) words += "th";
							} else {
								var mag = Math.floor(Math.log10(num) / 3);
								if (mag > magnitudes.length) mag = magnitudes.length;
								const factor = Math.pow(10, mag * 3);
								const mant = Math.floor(num / factor);
								const remainder = num - mant * factor;
								words = (prev ? ", " : "") + lookup(mant, false, false) + " " + magnitudes[mag - 1];
								if (remainder > 0) words += lookup(remainder, true, ord);
								else if (ord) words += "th";
							}
							return words;
						};
						return lookup(value, false, ordinal);
					}
					const wordValues = Object.create(null);
					few.forEach(function(word, index) {
						wordValues[word.toLowerCase()] = index;
					});
					ordinals.forEach(function(word, index) {
						wordValues[word.toLowerCase()] = index;
					});
					decades.forEach(function(word, index) {
						const lword = word.toLowerCase();
						wordValues[lword] = (index + 2) * 10;
						wordValues[lword.substring(0, word.length - 1) + "ieth"] = wordValues[lword];
					});
					wordValues.hundredth = 100;
					magnitudes.forEach(function(word, index) {
						const lword = word.toLowerCase();
						const val = Math.pow(10, (index + 1) * 3);
						wordValues[lword] = val;
						wordValues[lword + "th"] = val;
					});
					/**
					* Converts a number in english words to numeric value
					* @param {string} text - the number in words
					* @returns {number} - the numeric value
					*/
					function wordsToNumber(text) {
						const values = text.split(/,\s|\sand\s|[\s\\-]/).map((part) => wordValues[part]);
						let segs = [0];
						values.forEach((value) => {
							if (value < 100) {
								let top = segs.pop();
								if (top >= 1e3) {
									segs.push(top);
									top = 0;
								}
								segs.push(top + value);
							} else segs.push(segs.pop() * value);
						});
						return segs.reduce((a, b) => a + b, 0);
					}
					const romanNumerals = [
						[1e3, "m"],
						[900, "cm"],
						[500, "d"],
						[400, "cd"],
						[100, "c"],
						[90, "xc"],
						[50, "l"],
						[40, "xl"],
						[10, "x"],
						[9, "ix"],
						[5, "v"],
						[4, "iv"],
						[1, "i"]
					];
					const romanValues = {
						"M": 1e3,
						"D": 500,
						"C": 100,
						"L": 50,
						"X": 10,
						"V": 5,
						"I": 1
					};
					/**
					* converts a number to roman numerals
					* @param {number} value - the number
					* @returns {string} - the number in roman numerals
					*/
					function decimalToRoman(value) {
						for (var index = 0; index < romanNumerals.length; index++) {
							const numeral = romanNumerals[index];
							if (value >= numeral[0]) return numeral[1] + decimalToRoman(value - numeral[0]);
						}
						return "";
					}
					/**
					* converts roman numerals to a number
					* @param {string} roman - roman number
					* @returns {number} - the numeric value
					*/
					function romanToDecimal(roman) {
						var decimal = 0;
						var max = 1;
						for (var i = roman.length - 1; i >= 0; i--) {
							const digit = roman[i];
							const value = romanValues[digit];
							if (value < max) decimal -= value;
							else {
								max = value;
								decimal += value;
							}
						}
						return decimal;
					}
					/**
					* converts a number to spreadsheet style letters
					* @param {number} value - the number
					* @param {string} aChar - the character representing the start of the sequence, e.g. 'A'
					* @returns {string} - the letters
					*/
					function decimalToLetters(value, aChar) {
						var letters = [];
						var aCode = aChar.charCodeAt(0);
						while (value > 0) {
							letters.unshift(String.fromCharCode((value - 1) % 26 + aCode));
							value = Math.floor((value - 1) / 26);
						}
						return letters.join("");
					}
					/**
					* converts spreadsheet style letters to a number
					* @param {string} letters - the letters
					* @param {string} aChar - the character representing the start of the sequence, e.g. 'A'
					* @returns {number} - the numeric value
					*/
					function lettersToDecimal(letters, aChar) {
						var aCode = aChar.charCodeAt(0);
						var decimal = 0;
						for (var i = 0; i < letters.length; i++) decimal += (letters.charCodeAt(letters.length - i - 1) - aCode + 1) * Math.pow(26, i);
						return decimal;
					}
					/**
					* Formats an integer as specified by the XPath fn:format-integer function
					* See https://www.w3.org/TR/xpath-functions-31/#func-format-integer
					* @param {number} value - the number to be formatted
					* @param {string} picture - the picture string that specifies the format
					* @returns {string} - the formatted number
					*/
					function formatInteger(value, picture) {
						if (typeof value === "undefined") return;
						value = Math.floor(value);
						const format = analyseIntegerPicture(picture);
						return _formatInteger(value, format);
					}
					const formats = {
						DECIMAL: "decimal",
						LETTERS: "letters",
						ROMAN: "roman",
						WORDS: "words",
						SEQUENCE: "sequence"
					};
					const tcase = {
						UPPER: "upper",
						LOWER: "lower",
						TITLE: "title"
					};
					/**
					* formats an integer using a preprocessed representation of the picture string
					* @param {number} value - the number to be formatted
					* @param {object} format - the preprocessed representation of the pucture string
					* @returns {string} - the formatted number
					* @private
					*/
					function _formatInteger(value, format) {
						let formattedInteger;
						const negative = value < 0;
						value = Math.abs(value);
						switch (format.primary) {
							case formats.LETTERS:
								formattedInteger = decimalToLetters(value, format.case === tcase.UPPER ? "A" : "a");
								break;
							case formats.ROMAN:
								formattedInteger = decimalToRoman(value);
								if (format.case === tcase.UPPER) formattedInteger = formattedInteger.toUpperCase();
								break;
							case formats.WORDS:
								formattedInteger = numberToWords(value, format.ordinal);
								if (format.case === tcase.UPPER) formattedInteger = formattedInteger.toUpperCase();
								else if (format.case === tcase.LOWER) formattedInteger = formattedInteger.toLowerCase();
								break;
							case formats.DECIMAL:
								formattedInteger = "" + value;
								var padLength = format.mandatoryDigits - formattedInteger.length;
								if (padLength > 0) formattedInteger = new Array(padLength + 1).join("0") + formattedInteger;
								if (format.zeroCode !== 48) formattedInteger = stringToArray(formattedInteger).map((code) => {
									return String.fromCodePoint(code.codePointAt(0) + format.zeroCode - 48);
								}).join("");
								if (format.regular) {
									const n = Math.floor((formattedInteger.length - 1) / format.groupingSeparators.position);
									for (let ii = n; ii > 0; ii--) {
										const pos = formattedInteger.length - ii * format.groupingSeparators.position;
										formattedInteger = formattedInteger.substr(0, pos) + format.groupingSeparators.character + formattedInteger.substr(pos);
									}
								} else format.groupingSeparators.reverse().forEach((separator) => {
									const pos = formattedInteger.length - separator.position;
									formattedInteger = formattedInteger.substr(0, pos) + separator.character + formattedInteger.substr(pos);
								});
								if (format.ordinal) {
									var suffix = {
										"1": "st",
										"2": "nd",
										"3": "rd"
									}[formattedInteger[formattedInteger.length - 1]];
									if (!suffix || formattedInteger.length > 1 && formattedInteger[formattedInteger.length - 2] === "1") suffix = "th";
									formattedInteger = formattedInteger + suffix;
								}
								break;
							case formats.SEQUENCE: throw {
								code: "D3130",
								value: format.token
							};
						}
						if (negative) formattedInteger = "-" + formattedInteger;
						return formattedInteger;
					}
					const decimalGroups = [
						48,
						1632,
						1776,
						1984,
						2406,
						2534,
						2662,
						2790,
						2918,
						3046,
						3174,
						3302,
						3430,
						3558,
						3664,
						3792,
						3872,
						4160,
						4240,
						6112,
						6160,
						6470,
						6608,
						6784,
						6800,
						6992,
						7088,
						7232,
						7248,
						42528,
						43216,
						43264,
						43472,
						43504,
						43600,
						44016,
						65296
					];
					/**
					* preprocesses the picture string
					* @param {string} picture - picture string
					* @returns {{type: string, primary: string, case: string, ordinal: boolean}} - analysed picture
					*/
					function analyseIntegerPicture(picture) {
						const format = {
							type: "integer",
							primary: formats.DECIMAL,
							case: tcase.LOWER,
							ordinal: false
						};
						let primaryFormat;
						let formatModifier;
						const semicolon = picture.lastIndexOf(";");
						if (semicolon === -1) primaryFormat = picture;
						else {
							primaryFormat = picture.substring(0, semicolon);
							formatModifier = picture.substring(semicolon + 1);
							if (formatModifier[0] === "o") format.ordinal = true;
						}
						switch (primaryFormat) {
							case "A": format.case = tcase.UPPER;
							case "a":
								format.primary = formats.LETTERS;
								break;
							case "I": format.case = tcase.UPPER;
							case "i":
								format.primary = formats.ROMAN;
								break;
							case "W":
								format.case = tcase.UPPER;
								format.primary = formats.WORDS;
								break;
							case "Ww":
								format.case = tcase.TITLE;
								format.primary = formats.WORDS;
								break;
							case "w":
								format.primary = formats.WORDS;
								break;
							default: {
								let zeroCode = null;
								let mandatoryDigits = 0;
								let optionalDigits = 0;
								let groupingSeparators = [];
								let separatorPosition = 0;
								stringToArray(primaryFormat).map((c) => c.codePointAt(0)).reverse().forEach((codePoint) => {
									let digit = false;
									for (let ii = 0; ii < decimalGroups.length; ii++) {
										const group = decimalGroups[ii];
										if (codePoint >= group && codePoint <= group + 9) {
											digit = true;
											mandatoryDigits++;
											separatorPosition++;
											if (zeroCode === null) zeroCode = group;
											else if (group !== zeroCode) throw { code: "D3131" };
											break;
										}
									}
									if (!digit) {
										if (codePoint === 35) {
											separatorPosition++;
											optionalDigits++;
										} else groupingSeparators.push({
											position: separatorPosition,
											character: String.fromCodePoint(codePoint)
										});
									}
								});
								if (mandatoryDigits > 0) {
									format.primary = formats.DECIMAL;
									format.zeroCode = zeroCode;
									format.mandatoryDigits = mandatoryDigits;
									format.optionalDigits = optionalDigits;
									const regularRepeat = function(separators) {
										if (separators.length === 0) return 0;
										const sepChar = separators[0].character;
										for (let ii = 1; ii < separators.length; ii++) if (separators[ii].character !== sepChar) return 0;
										const indexes = separators.map((separator) => separator.position);
										const gcd = function(a, b) {
											return b === 0 ? a : gcd(b, a % b);
										};
										const factor = indexes.reduce(gcd);
										for (let index = 1; index <= indexes.length; index++) if (indexes.indexOf(index * factor) === -1) return 0;
										return factor;
									};
									const regular = regularRepeat(groupingSeparators);
									if (regular > 0) {
										format.regular = true;
										format.groupingSeparators = {
											position: regular,
											character: groupingSeparators[0].character
										};
									} else {
										format.regular = false;
										format.groupingSeparators = groupingSeparators;
									}
								} else {
									format.primary = formats.SEQUENCE;
									format.token = primaryFormat;
								}
							}
						}
						return format;
					}
					const defaultPresentationModifiers = {
						Y: "1",
						M: "1",
						D: "1",
						d: "1",
						F: "n",
						W: "1",
						w: "1",
						X: "1",
						x: "1",
						H: "1",
						h: "1",
						P: "n",
						m: "01",
						s: "01",
						f: "1",
						Z: "01:01",
						z: "01:01",
						C: "n",
						E: "n"
					};
					/**
					* analyse the date-time picture string
					* @param {string} picture - picture string
					* @returns {{type: string, parts: Array}} - the analysed string
					*/
					function analyseDateTimePicture(picture) {
						var spec = [];
						const format = {
							type: "datetime",
							parts: spec
						};
						const addLiteral = function(start, end) {
							if (end > start) {
								let literal = picture.substring(start, end);
								literal = literal.split("]]").join("]");
								spec.push({
									type: "literal",
									value: literal
								});
							}
						};
						var start = 0;
						var pos = 0;
						while (pos < picture.length) {
							if (picture.charAt(pos) === "[") {
								if (picture.charAt(pos + 1) === "[") {
									addLiteral(start, pos);
									spec.push({
										type: "literal",
										value: "["
									});
									pos += 2;
									start = pos;
									continue;
								}
								addLiteral(start, pos);
								start = pos;
								pos = picture.indexOf("]", start);
								if (pos === -1) throw { code: "D3135" };
								let marker = picture.substring(start + 1, pos);
								marker = marker.split(/\s+/).join("");
								var def = {
									type: "marker",
									component: marker.charAt(0)
								};
								var comma = marker.lastIndexOf(",");
								var presMod;
								if (comma !== -1) {
									const widthMod = marker.substring(comma + 1);
									const dash = widthMod.indexOf("-");
									let min;
									let max;
									const parseWidth = function(wm) {
										if (typeof wm === "undefined" || wm === "*") return;
										else return parseInt(wm);
									};
									if (dash === -1) min = widthMod;
									else {
										min = widthMod.substring(0, dash);
										max = widthMod.substring(dash + 1);
									}
									def.width = {
										min: parseWidth(min),
										max: parseWidth(max)
									};
									presMod = marker.substring(1, comma);
								} else presMod = marker.substring(1);
								if (presMod.length === 1) def.presentation1 = presMod;
								else if (presMod.length > 1) {
									var lastChar = presMod.charAt(presMod.length - 1);
									if ("atco".indexOf(lastChar) !== -1) {
										def.presentation2 = lastChar;
										if (lastChar === "o") def.ordinal = true;
										def.presentation1 = presMod.substring(0, presMod.length - 1);
									} else def.presentation1 = presMod;
								} else def.presentation1 = defaultPresentationModifiers[def.component];
								if (typeof def.presentation1 === "undefined") throw {
									code: "D3132",
									value: def.component
								};
								if (def.presentation1[0] === "n") def.names = tcase.LOWER;
								else if (def.presentation1[0] === "N") {
									if (def.presentation1[1] === "n") def.names = tcase.TITLE;
									else def.names = tcase.UPPER;
								} else if ("YMDdFWwXxHhmsf".indexOf(def.component) !== -1) {
									var integerPattern = def.presentation1;
									if (def.presentation2) integerPattern += ";" + def.presentation2;
									def.integerFormat = analyseIntegerPicture(integerPattern);
									if (def.width && def.width.min !== void 0) {
										if (def.integerFormat.mandatoryDigits < def.width.min) def.integerFormat.mandatoryDigits = def.width.min;
									}
									if (def.component === "Y") {
										def.n = -1;
										if (def.width && def.width.max !== void 0) {
											def.n = def.width.max;
											def.integerFormat.mandatoryDigits = def.n;
										} else {
											var w = def.integerFormat.mandatoryDigits + def.integerFormat.optionalDigits;
											if (w >= 2) def.n = w;
										}
									}
									const previousPart = spec[spec.length - 1];
									if (previousPart && previousPart.integerFormat) previousPart.integerFormat.parseWidth = previousPart.integerFormat.mandatoryDigits;
								}
								if (def.component === "Z" || def.component === "z") def.integerFormat = analyseIntegerPicture(def.presentation1);
								spec.push(def);
								start = pos + 1;
							}
							pos++;
						}
						addLiteral(start, pos);
						return format;
					}
					const days = [
						"",
						"Monday",
						"Tuesday",
						"Wednesday",
						"Thursday",
						"Friday",
						"Saturday",
						"Sunday"
					];
					const months = [
						"January",
						"February",
						"March",
						"April",
						"May",
						"June",
						"July",
						"August",
						"September",
						"October",
						"November",
						"December"
					];
					const millisInADay = 864e5;
					const startOfFirstWeek = function(ym) {
						const jan1 = Date.UTC(ym.year, ym.month);
						var dayOfJan1 = new Date(jan1).getUTCDay();
						if (dayOfJan1 === 0) dayOfJan1 = 7;
						return dayOfJan1 > 4 ? jan1 + (8 - dayOfJan1) * millisInADay : jan1 - (dayOfJan1 - 1) * millisInADay;
					};
					const yearMonth = function(year, month) {
						return {
							year,
							month,
							nextMonth: function() {
								return month === 11 ? yearMonth(year + 1, 0) : yearMonth(year, month + 1);
							},
							previousMonth: function() {
								return month === 0 ? yearMonth(year - 1, 11) : yearMonth(year, month - 1);
							},
							nextYear: function() {
								return yearMonth(year + 1, month);
							},
							previousYear: function() {
								return yearMonth(year - 1, month);
							}
						};
					};
					const deltaWeeks = function(start, end) {
						return (end - start) / (millisInADay * 7) + 1;
					};
					const getDateTimeFragment = (date, component) => {
						let componentValue;
						switch (component) {
							case "Y":
								componentValue = date.getUTCFullYear();
								break;
							case "M":
								componentValue = date.getUTCMonth() + 1;
								break;
							case "D":
								componentValue = date.getUTCDate();
								break;
							case "d":
								componentValue = (Date.UTC(date.getUTCFullYear(), date.getUTCMonth(), date.getUTCDate()) - Date.UTC(date.getUTCFullYear(), 0)) / millisInADay + 1;
								break;
							case "F":
								componentValue = date.getUTCDay();
								if (componentValue === 0) componentValue = 7;
								break;
							case "W": {
								const thisYear = yearMonth(date.getUTCFullYear(), 0);
								const startOfWeek1 = startOfFirstWeek(thisYear);
								const today = Date.UTC(thisYear.year, date.getUTCMonth(), date.getUTCDate());
								let week = deltaWeeks(startOfWeek1, today);
								if (week > 52) {
									if (today >= startOfFirstWeek(thisYear.nextYear())) week = 1;
								} else if (week < 1) {
									const startOfPreviousYear = startOfFirstWeek(thisYear.previousYear());
									week = deltaWeeks(startOfPreviousYear, today);
								}
								componentValue = Math.floor(week);
								break;
							}
							case "w": {
								const thisMonth = yearMonth(date.getUTCFullYear(), date.getUTCMonth());
								const startOfWeek1 = startOfFirstWeek(thisMonth);
								const today = Date.UTC(thisMonth.year, thisMonth.month, date.getUTCDate());
								let week = deltaWeeks(startOfWeek1, today);
								if (week > 4) {
									if (today >= startOfFirstWeek(thisMonth.nextMonth())) week = 1;
								} else if (week < 1) {
									const startOfPreviousMonth = startOfFirstWeek(thisMonth.previousMonth());
									week = deltaWeeks(startOfPreviousMonth, today);
								}
								componentValue = Math.floor(week);
								break;
							}
							case "X": {
								const thisYear = yearMonth(date.getUTCFullYear(), 0);
								const startOfISOYear = startOfFirstWeek(thisYear);
								const endOfISOYear = startOfFirstWeek(thisYear.nextYear());
								const now = date.getTime();
								if (now < startOfISOYear) componentValue = thisYear.year - 1;
								else if (now >= endOfISOYear) componentValue = thisYear.year + 1;
								else componentValue = thisYear.year;
								break;
							}
							case "x": {
								const thisMonth = yearMonth(date.getUTCFullYear(), date.getUTCMonth());
								const startOfISOMonth = startOfFirstWeek(thisMonth);
								const nextMonth = thisMonth.nextMonth();
								const endOfISOMonth = startOfFirstWeek(nextMonth);
								const now = date.getTime();
								if (now < startOfISOMonth) componentValue = thisMonth.previousMonth().month + 1;
								else if (now >= endOfISOMonth) componentValue = nextMonth.month + 1;
								else componentValue = thisMonth.month + 1;
								break;
							}
							case "H":
								componentValue = date.getUTCHours();
								break;
							case "h":
								componentValue = date.getUTCHours();
								componentValue = componentValue % 12;
								if (componentValue === 0) componentValue = 12;
								break;
							case "P":
								componentValue = date.getUTCHours() >= 12 ? "pm" : "am";
								break;
							case "m":
								componentValue = date.getUTCMinutes();
								break;
							case "s":
								componentValue = date.getUTCSeconds();
								break;
							case "f":
								componentValue = date.getUTCMilliseconds();
								break;
							case "Z":
							case "z": break;
							case "C":
								componentValue = "ISO";
								break;
							case "E": componentValue = "ISO";
						}
						return componentValue;
					};
					let iso8601Spec = null;
					/**
					* formats the date/time as specified by the XPath fn:format-dateTime function
					* @param {number} millis - the timestamp to be formatted, in millis since the epoch
					* @param {string} picture - the picture string that specifies the format
					* @param {string} timezone - the timezone to use
					* @returns {string} - the formatted timestamp
					*/
					function formatDateTime(millis, picture, timezone) {
						var offsetHours = 0;
						var offsetMinutes = 0;
						if (typeof timezone !== "undefined") {
							const offset = parseInt(timezone);
							offsetHours = Math.floor(offset / 100);
							offsetMinutes = offset % 100;
						}
						var formatComponent = function(date, markerSpec) {
							var componentValue = getDateTimeFragment(date, markerSpec.component);
							if ("YMDdFWwXxHhms".indexOf(markerSpec.component) !== -1) {
								if (markerSpec.component === "Y") {
									if (markerSpec.n !== -1) componentValue = componentValue % Math.pow(10, markerSpec.n);
								}
								if (markerSpec.names) {
									if (markerSpec.component === "M" || markerSpec.component === "x") componentValue = months[componentValue - 1];
									else if (markerSpec.component === "F") componentValue = days[componentValue];
									else throw {
										code: "D3133",
										value: markerSpec.component
									};
									if (markerSpec.names === tcase.UPPER) componentValue = componentValue.toUpperCase();
									else if (markerSpec.names === tcase.LOWER) componentValue = componentValue.toLowerCase();
									if (markerSpec.width && componentValue.length > markerSpec.width.max) componentValue = componentValue.substring(0, markerSpec.width.max);
								} else componentValue = _formatInteger(componentValue, markerSpec.integerFormat);
							} else if (markerSpec.component === "f") componentValue = _formatInteger(componentValue, markerSpec.integerFormat);
							else if (markerSpec.component === "Z" || markerSpec.component === "z") {
								const offset = offsetHours * 100 + offsetMinutes;
								if (markerSpec.integerFormat.regular) componentValue = _formatInteger(offset, markerSpec.integerFormat);
								else {
									const numDigits = markerSpec.integerFormat.mandatoryDigits;
									if (numDigits === 1 || numDigits === 2) {
										componentValue = _formatInteger(offsetHours, markerSpec.integerFormat);
										if (offsetMinutes !== 0) componentValue += ":" + formatInteger(offsetMinutes, "00");
									} else if (numDigits === 3 || numDigits === 4) componentValue = _formatInteger(offset, markerSpec.integerFormat);
									else throw {
										code: "D3134",
										value: numDigits
									};
								}
								if (offset >= 0) componentValue = "+" + componentValue;
								if (markerSpec.component === "z") componentValue = "GMT" + componentValue;
								if (offset === 0 && markerSpec.presentation2 === "t") componentValue = "Z";
							} else if (markerSpec.component === "P") {
								if (markerSpec.names === tcase.UPPER) componentValue = componentValue.toUpperCase();
							}
							return componentValue;
						};
						let formatSpec;
						if (typeof picture === "undefined") {
							if (iso8601Spec === null) iso8601Spec = analyseDateTimePicture("[Y0001]-[M01]-[D01]T[H01]:[m01]:[s01].[f001][Z01:01t]");
							formatSpec = iso8601Spec;
						} else formatSpec = analyseDateTimePicture(picture);
						const offsetMillis = (60 * offsetHours + offsetMinutes) * 60 * 1e3;
						const dateTime = new Date(millis + offsetMillis);
						let result = "";
						formatSpec.parts.forEach(function(part) {
							if (part.type === "literal") result += part.value;
							else result += formatComponent(dateTime, part);
						});
						return result;
					}
					/**
					* Generate a regex to parse integers or timestamps
					* @param {object} formatSpec - object representing the format
					* @returns {object} - regex
					*/
					function generateRegex(formatSpec) {
						var matcher = Object.create(null);
						if (formatSpec.type === "datetime") {
							matcher.type = "datetime";
							matcher.parts = formatSpec.parts.map(function(part) {
								var res = Object.create(null);
								if (part.type === "literal") res.regex = part.value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
								else if (part.component === "Z" || part.component === "z") {
									let separator;
									if (!Array.isArray(part.integerFormat.groupingSeparators)) separator = part.integerFormat.groupingSeparators;
									res.regex = "";
									if (part.component === "z") res.regex = "GMT";
									res.regex += "[-+][0-9]+";
									if (separator) res.regex += separator.character + "[0-9]+";
									res.parse = function(value) {
										if (part.component === "z") value = value.substring(3);
										let offsetHours = 0;
										let offsetMinutes = 0;
										if (separator) {
											offsetHours = Number.parseInt(value.substring(0, value.indexOf(separator.character)));
											offsetMinutes = Number.parseInt(value.substring(value.indexOf(separator.character) + 1));
										} else if (value.length - 1 <= 2) offsetHours = Number.parseInt(value);
										else {
											offsetHours = Number.parseInt(value.substring(0, 3));
											offsetMinutes = Number.parseInt(value.substring(3));
										}
										return offsetHours * 60 + offsetMinutes;
									};
								} else if (part.component === "f") {
									res.regex = "[0-9]+";
									res.parse = function(value) {
										return parseFloat("0." + value.substring(0, 3)) * 1e3;
									};
								} else if (part.integerFormat) res = generateRegex(part.integerFormat);
								else {
									res.regex = "[a-zA-Z]+";
									var lookup = Object.create(null);
									if (part.component === "M" || part.component === "x") months.forEach(function(name, index) {
										if (part.width && part.width.max) lookup[name.substring(0, part.width.max)] = index + 1;
										else lookup[name] = index + 1;
									});
									else if (part.component === "F") days.forEach(function(name, index) {
										if (index > 0) {
											if (part.width && part.width.max) lookup[name.substring(0, part.width.max)] = index;
											else lookup[name] = index;
										}
									});
									else if (part.component === "P") lookup = {
										"am": 0,
										"AM": 0,
										"pm": 1,
										"PM": 1
									};
									else throw {
										code: "D3133",
										value: part.component
									};
									res.parse = function(value) {
										return lookup[value];
									};
								}
								res.component = part.component;
								return res;
							});
						} else {
							matcher.type = "integer";
							const isUpper = formatSpec.case === tcase.UPPER;
							switch (formatSpec.primary) {
								case formats.LETTERS:
									matcher.regex = isUpper ? "[A-Z]+" : "[a-z]+";
									matcher.parse = function(value) {
										return lettersToDecimal(value, isUpper ? "A" : "a");
									};
									break;
								case formats.ROMAN:
									matcher.regex = isUpper ? "[MDCLXVI]+" : "[mdclxvi]+";
									matcher.parse = function(value) {
										return romanToDecimal(isUpper ? value : value.toUpperCase());
									};
									break;
								case formats.WORDS:
									matcher.regex = "(?:" + Object.keys(wordValues).concat("and", "[\\-, ]").join("|") + ")+";
									matcher.parse = function(value) {
										return wordsToNumber(value.toLowerCase());
									};
									break;
								case formats.DECIMAL:
									matcher.regex = "[0-9]";
									if (formatSpec.parseWidth) matcher.regex += `{${formatSpec.parseWidth}}`;
									else matcher.regex += "+";
									if (formatSpec.ordinal) matcher.regex += "(?:th|st|nd|rd)";
									matcher.parse = function(value) {
										let digits = value;
										if (formatSpec.ordinal) digits = value.substring(0, value.length - 2);
										if (formatSpec.regular) digits = digits.split(",").join("");
										else formatSpec.groupingSeparators.forEach((sep) => {
											digits = digits.split(sep.character).join("");
										});
										if (formatSpec.zeroCode !== 48) digits = digits.split("").map((char) => String.fromCodePoint(char.codePointAt(0) - formatSpec.zeroCode + 48)).join("");
										return parseInt(digits);
									};
									break;
								case formats.SEQUENCE: throw {
									code: "D3130",
									value: formatSpec.token
								};
							}
						}
						return matcher;
					}
					/**
					* parse a string containing an integer as specified by the picture string
					* @param {string} value - the string to parse
					* @param {string} picture - the picture string
					* @returns {number} - the parsed number
					*/
					function parseInteger(value, picture) {
						if (typeof value === "undefined") return;
						return generateRegex(analyseIntegerPicture(picture)).parse(value);
					}
					/**
					* parse a string containing a timestamp as specified by the picture string
					* @param {string} timestamp - the string to parse
					* @param {string} picture - the picture string
					* @returns {number} - the parsed timestamp in millis since the epoch
					*/
					function parseDateTime(timestamp, picture) {
						const matchSpec = generateRegex(analyseDateTimePicture(picture));
						const fullRegex = "^" + matchSpec.parts.map((part) => "(" + part.regex + ")").join("") + "$";
						var info = new RegExp(fullRegex, "i").exec(timestamp);
						if (info !== null) {
							const dmA = 161;
							const dmB = 130;
							const dmC = 84;
							const dmD = 72;
							const tmA = 23;
							const tmB = 47;
							const components = Object.create(null);
							for (let i = 1; i < info.length; i++) {
								const mpart = matchSpec.parts[i - 1];
								if (mpart.parse) components[mpart.component] = mpart.parse(info[i]);
							}
							if (Object.getOwnPropertyNames(components).length === 0) return;
							let mask = 0;
							const shift = (bit) => {
								mask <<= 1;
								mask += bit ? 1 : 0;
							};
							const isType = (type) => {
								return !(~type & mask) && !!(type & mask);
							};
							"YXMxWwdD".split("").forEach((part) => shift(components[part]));
							const dateB = !isType(dmA) && isType(dmB);
							const dateC = isType(dmC);
							const dateD = !dateC && isType(dmD);
							mask = 0;
							"PHhmsf".split("").forEach((part) => shift(components[part]));
							const timeB = !isType(tmA) && isType(tmB);
							const comps = (dateB ? "YD" : dateC ? "XxwF" : dateD ? "XWF" : "YMD") + (timeB ? "Phmsf" : "Hmsf");
							const now = this.environment.timestamp;
							let startSpecified = false;
							let endSpecified = false;
							comps.split("").forEach((part) => {
								if (typeof components[part] === "undefined") {
									if (startSpecified) {
										components[part] = "MDd".indexOf(part) !== -1 ? 1 : 0;
										endSpecified = true;
									} else components[part] = getDateTimeFragment(now, part);
								} else {
									startSpecified = true;
									if (endSpecified) throw { code: "D3136" };
								}
							});
							if (components.M > 0) components.M -= 1;
							else components.M = 0;
							if (dateB) {
								const firstJan = Date.UTC(components.Y, 0);
								const offsetMillis = (components.d - 1) * 1e3 * 60 * 60 * 24;
								const derivedDate = new Date(firstJan + offsetMillis);
								components.M = derivedDate.getUTCMonth();
								components.D = derivedDate.getUTCDate();
							}
							if (dateC) throw { code: "D3136" };
							if (dateD) throw { code: "D3136" };
							if (timeB) {
								components.H = components.h === 12 ? 0 : components.h;
								if (components.P === 1) components.H += 12;
							}
							var millis = Date.UTC(components.Y, components.M, components.D, components.H, components.m, components.s, components.f);
							if (components.Z || components.z) millis -= (components.Z || components.z) * 60 * 1e3;
							return millis;
						}
					}
					var iso8601regex = /* @__PURE__ */ new RegExp("^\\d{4}(-[01]\\d)?(-[0-3]\\d)?(T[0-2]\\d:[0-5]\\d:[0-5]\\d)?(\\.\\d+)?([+-][0-2]\\d:?[0-5]\\d|Z)?$");
					/**
					* Converts an ISO 8601 timestamp to milliseconds since the epoch
					*
					* @param {string} timestamp - the timestamp to be converted
					* @param {string} [picture] - the picture string defining the format of the timestamp (defaults to ISO 8601)
					* @returns {Number} - milliseconds since the epoch
					*/
					function toMillis(timestamp, picture) {
						if (typeof timestamp === "undefined") return;
						if (typeof picture === "undefined") {
							if (!iso8601regex.test(timestamp)) throw {
								stack: (/* @__PURE__ */ new Error()).stack,
								code: "D3110",
								value: timestamp
							};
							return Date.parse(timestamp);
						} else return parseDateTime.call(this, timestamp, picture);
					}
					/**
					* Converts milliseconds since the epoch to an ISO 8601 timestamp
					* @param {Number} millis - milliseconds since the epoch to be converted
					* @param {string} [picture] - the picture string defining the format of the timestamp (defaults to ISO 8601)
					* @param {string} [timezone] - the timezone to format the timestamp in (defaults to UTC)
					* @returns {String} - the formatted timestamp
					*/
					function fromMillis(millis, picture, timezone) {
						if (typeof millis === "undefined") return;
						return formatDateTime.call(this, millis, picture, timezone);
					}
					return {
						formatInteger,
						parseInteger,
						fromMillis,
						toMillis
					};
				})();
			}, { "./utils": 6 }],
			2: [function(require, module, exports) {
				(function(global) {
					(function() {
						/**
						* © Copyright IBM Corp. 2016, 2018 All Rights Reserved
						*   Project name: JSONata
						*   This project is licensed under the MIT License, see LICENSE
						*/
						var utils = require("./utils");
						module.exports = (() => {
							"use strict";
							var isNumeric = utils.isNumeric;
							var isArrayOfStrings = utils.isArrayOfStrings;
							var isArrayOfNumbers = utils.isArrayOfNumbers;
							var isSequence = utils.isSequence;
							var isFunction = utils.isFunction;
							var isLambda = utils.isLambda;
							var isPromise = utils.isPromise;
							var getFunctionArity = utils.getFunctionArity;
							var deepEquals = utils.isDeepEqual;
							var stringToArray = utils.stringToArray;
							/**
							* Sum function
							* @param {Object} args - Arguments
							* @returns {number} Total value of arguments
							*/
							function sum(args) {
								if (typeof args === "undefined") return;
								var total = 0;
								args.forEach(function(num) {
									total += num;
								});
								return total;
							}
							/**
							* Count function
							* @param {Object} args - Arguments
							* @returns {number} Number of elements in the array
							*/
							function count(args) {
								if (typeof args === "undefined") return 0;
								return args.length;
							}
							/**
							* Max function
							* @param {Object} args - Arguments
							* @returns {number} Max element in the array
							*/
							function max(args) {
								if (typeof args === "undefined" || args.length === 0) return;
								return Math.max.apply(Math, args);
							}
							/**
							* Min function
							* @param {Object} args - Arguments
							* @returns {number} Min element in the array
							*/
							function min(args) {
								if (typeof args === "undefined" || args.length === 0) return;
								return Math.min.apply(Math, args);
							}
							/**
							* Average function
							* @param {Object} args - Arguments
							* @returns {number} Average element in the array
							*/
							function average(args) {
								if (typeof args === "undefined" || args.length === 0) return;
								var total = 0;
								args.forEach(function(num) {
									total += num;
								});
								return total / args.length;
							}
							/**
							* Stringify arguments
							* @param {Object} arg - Arguments
							* @param {boolean} [prettify] - Pretty print the result
							* @returns {String} String from arguments
							*/
							function string(arg, prettify = false) {
								if (typeof arg === "undefined") return;
								var str;
								if (typeof arg === "string") str = arg;
								else if (isFunction(arg)) str = "";
								else if (typeof arg === "number" && !isFinite(arg)) throw {
									code: "D3001",
									value: arg,
									stack: (/* @__PURE__ */ new Error()).stack
								};
								else {
									var space = prettify ? 2 : 0;
									if (Array.isArray(arg) && arg.outerWrapper) arg = arg[0];
									str = JSON.stringify(arg, function(key, val) {
										if (typeof val !== "undefined" && val !== null && isNumeric(val)) return val.toPrecision && !Number.isInteger(val) ? Number(val.toPrecision(15)) : val;
										return val && isFunction(val) ? "" : val;
									}, space);
								}
								return str;
							}
							/**
							* Create substring based on character number and length
							* @param {String} str - String to evaluate
							* @param {Integer} start - Character number to start substring
							* @param {Integer} [length] - Number of characters in substring
							* @returns {string|*} Substring
							*/
							function substring(str, start, length) {
								if (typeof str === "undefined") return;
								var strArray = stringToArray(str);
								var strLength = strArray.length;
								if (strLength + start < 0) start = 0;
								if (typeof length !== "undefined") {
									if (length <= 0) return "";
									var end = start >= 0 ? start + length : strLength + start + length;
									return strArray.slice(start, end).join("");
								}
								return strArray.slice(start).join("");
							}
							/**
							* Create substring up until a character
							* @param {String} str - String to evaluate
							* @param {String} chars - Character to define substring boundary
							* @returns {*} Substring
							*/
							function substringBefore(str, chars) {
								if (typeof str === "undefined") return;
								var pos = str.indexOf(chars);
								if (pos > -1) return str.substr(0, pos);
								else return str;
							}
							/**
							* Create substring after a character
							* @param {String} str - String to evaluate
							* @param {String} chars - Character to define substring boundary
							* @returns {*} Substring
							*/
							function substringAfter(str, chars) {
								if (typeof str === "undefined") return;
								var pos = str.indexOf(chars);
								if (pos > -1) return str.substr(pos + chars.length);
								else return str;
							}
							/**
							* Lowercase a string
							* @param {String} str - String to evaluate
							* @returns {string} Lowercase string
							*/
							function lowercase(str) {
								if (typeof str === "undefined") return;
								return str.toLowerCase();
							}
							/**
							* Uppercase a string
							* @param {String} str - String to evaluate
							* @returns {string} Uppercase string
							*/
							function uppercase(str) {
								if (typeof str === "undefined") return;
								return str.toUpperCase();
							}
							/**
							* length of a string
							* @param {String} str - string
							* @returns {Number} The number of characters in the string
							*/
							function length(str) {
								if (typeof str === "undefined") return;
								return stringToArray(str).length;
							}
							/**
							* Normalize and trim whitespace within a string
							* @param {string} str - string to be trimmed
							* @returns {string} - trimmed string
							*/
							function trim(str) {
								if (typeof str === "undefined") return;
								var result = str.replace(/[ \t\n\r]+/gm, " ");
								if (result.charAt(0) === " ") result = result.substring(1);
								if (result.charAt(result.length - 1) === " ") result = result.substring(0, result.length - 1);
								return result;
							}
							/**
							* Pad a string to a minimum width by adding characters to the start or end
							* @param {string} str - string to be padded
							* @param {number} width - the minimum width; +ve pads to the right, -ve pads to the left
							* @param {string} [char] - the pad character(s); defaults to ' '
							* @returns {string} - padded string
							*/
							function pad(str, width, char) {
								if (typeof str === "undefined") return;
								if (typeof char === "undefined" || char.length === 0) char = " ";
								var result;
								width = Math.trunc(width);
								var padLength = Math.abs(width) - length(str);
								if (padLength > 0) {
									var padding = new Array(padLength + 1).join(char);
									if (char.length > 1) padding = substring(padding, 0, padLength);
									if (width > 0) result = str + padding;
									else result = padding + str;
								} else result = str;
								return result;
							}
							/**
							* Evaluate the matcher function against the str arg
							*
							* @param {*} matcher - matching function (native or lambda)
							* @param {string} str - the string to match against
							* @returns {object} - structure that represents the match(es)
							*/
							async function evaluateMatcher(matcher, str) {
								var result = matcher.apply(this, [str]);
								if (isPromise(result)) result = await result;
								if (result && !(typeof result.start === "number" || result.end === "number" || Array.isArray(result.groups) || isFunction(result.next))) throw {
									code: "T1010",
									stack: (/* @__PURE__ */ new Error()).stack
								};
								return result;
							}
							/**
							* Tests if the str contains the token
							* @param {String} str - string to test
							* @param {String} token - substring or regex to find
							* @returns {Boolean} - true if str contains token
							*/
							async function contains(str, token) {
								if (typeof str === "undefined") return;
								var result;
								if (typeof token === "string") result = str.indexOf(token) !== -1;
								else result = typeof await evaluateMatcher(token, str) !== "undefined";
								return result;
							}
							/**
							* Match a string with a regex returning an array of object containing details of each match
							* @param {String} str - string
							* @param {String} regex - the regex applied to the string
							* @param {Integer} [limit] - max number of matches to return
							* @returns {Array} The array of match objects
							*/
							async function match(str, regex, limit) {
								if (typeof str === "undefined") return;
								if (limit < 0) throw {
									stack: (/* @__PURE__ */ new Error()).stack,
									value: limit,
									code: "D3040",
									index: 3
								};
								var result = this.createSequence();
								if (typeof limit === "undefined" || limit > 0) {
									var count = 0;
									var matches = await evaluateMatcher(regex, str);
									if (typeof matches !== "undefined") while (typeof matches !== "undefined" && (typeof limit === "undefined" || count < limit)) {
										result.push({
											match: matches.match,
											index: matches.start,
											groups: matches.groups
										});
										matches = await evaluateMatcher(matches.next);
										count++;
									}
								}
								return result;
							}
							/**
							* Match a string with a regex returning an array of object containing details of each match
							* @param {String} str - string
							* @param {String} pattern - the substring/regex applied to the string
							* @param {String} replacement - text to replace the matched substrings
							* @param {Integer} [limit] - max number of matches to return
							* @returns {Array} The array of match objects
							*/
							async function replace(str, pattern, replacement, limit) {
								if (typeof str === "undefined") return;
								var self = this;
								if (pattern === "") throw {
									code: "D3010",
									stack: (/* @__PURE__ */ new Error()).stack,
									value: pattern,
									index: 2
								};
								if (limit < 0) throw {
									code: "D3011",
									stack: (/* @__PURE__ */ new Error()).stack,
									value: limit,
									index: 4
								};
								var replacer;
								if (typeof replacement === "string") replacer = function(regexMatch) {
									var substitute = "";
									var position = 0;
									var index = replacement.indexOf("$", position);
									while (index !== -1 && position < replacement.length) {
										substitute += replacement.substring(position, index);
										position = index + 1;
										var dollarVal = replacement.charAt(position);
										if (dollarVal === "$") {
											substitute += "$";
											position++;
										} else if (dollarVal === "0") {
											substitute += regexMatch.match;
											position++;
										} else {
											var maxDigits;
											if (regexMatch.groups.length === 0) maxDigits = 1;
											else maxDigits = Math.floor(Math.log(regexMatch.groups.length) * Math.LOG10E) + 1;
											index = parseInt(replacement.substring(position, position + maxDigits), 10);
											if (maxDigits > 1 && index > regexMatch.groups.length) index = parseInt(replacement.substring(position, position + maxDigits - 1), 10);
											if (!isNaN(index)) {
												if (regexMatch.groups.length > 0) {
													var submatch = regexMatch.groups[index - 1];
													if (typeof submatch !== "undefined") substitute += submatch;
												}
												position += index.toString().length;
											} else substitute += "$";
										}
										index = replacement.indexOf("$", position);
									}
									substitute += replacement.substring(position);
									return substitute;
								};
								else replacer = replacement;
								var result = "";
								var position = 0;
								if (typeof limit === "undefined" || limit > 0) {
									var count = 0;
									if (typeof pattern === "string") {
										var index = str.indexOf(pattern, position);
										while (index !== -1 && (typeof limit === "undefined" || count < limit)) {
											result += str.substring(position, index);
											result += replacement;
											position = index + pattern.length;
											count++;
											index = str.indexOf(pattern, position);
										}
										result += str.substring(position);
									} else {
										var matches = await evaluateMatcher(pattern, str);
										if (typeof matches !== "undefined") {
											while (typeof matches !== "undefined" && (typeof limit === "undefined" || count < limit)) {
												result += str.substring(position, matches.start);
												var replacedWith = replacer.apply(self, [matches]);
												if (isPromise(replacedWith)) replacedWith = await replacedWith;
												if (typeof replacedWith === "string") result += replacedWith;
												else throw {
													code: "D3012",
													stack: (/* @__PURE__ */ new Error()).stack,
													value: replacedWith
												};
												position = matches.start + matches.match.length;
												count++;
												matches = await evaluateMatcher(matches.next);
											}
											result += str.substring(position);
										} else result = str;
									}
								} else result = str;
								return result;
							}
							/**
							* Base64 encode a string
							* @param {String} str - string
							* @returns {String} Base 64 encoding of the binary data
							*/
							function base64encode(str) {
								if (typeof str === "undefined") return;
								return (typeof window !== "undefined" ? 
								/* istanbul ignore next */ window.btoa : function(str) {
									return new global.Buffer.from(str, "binary").toString("base64");
								})(str);
							}
							/**
							* Base64 decode a string
							* @param {String} str - string
							* @returns {String} Base 64 encoding of the binary data
							*/
							function base64decode(str) {
								if (typeof str === "undefined") return;
								return (typeof window !== "undefined" ? 
								/* istanbul ignore next */ window.atob : function(str) {
									return new global.Buffer.from(str, "base64").toString("binary");
								})(str);
							}
							/**
							* Encode a string into a component for a url
							* @param {String} str - String to encode
							* @returns {string} Encoded string
							*/
							function encodeUrlComponent(str) {
								if (typeof str === "undefined") return;
								var returnVal;
								try {
									returnVal = encodeURIComponent(str);
								} catch (e) {
									throw {
										code: "D3140",
										stack: (/* @__PURE__ */ new Error()).stack,
										value: str,
										functionName: "encodeUrlComponent"
									};
								}
								return returnVal;
							}
							/**
							* Encode a string into a url
							* @param {String} str - String to encode
							* @returns {string} Encoded string
							*/
							function encodeUrl(str) {
								if (typeof str === "undefined") return;
								var returnVal;
								try {
									returnVal = encodeURI(str);
								} catch (e) {
									throw {
										code: "D3140",
										stack: (/* @__PURE__ */ new Error()).stack,
										value: str,
										functionName: "encodeUrl"
									};
								}
								return returnVal;
							}
							/**
							* Decode a string from a component for a url
							* @param {String} str - String to decode
							* @returns {string} Decoded string
							*/
							function decodeUrlComponent(str) {
								if (typeof str === "undefined") return;
								var returnVal;
								try {
									returnVal = decodeURIComponent(str);
								} catch (e) {
									throw {
										code: "D3140",
										stack: (/* @__PURE__ */ new Error()).stack,
										value: str,
										functionName: "decodeUrlComponent"
									};
								}
								return returnVal;
							}
							/**
							* Decode a string from a url
							* @param {String} str - String to decode
							* @returns {string} Decoded string
							*/
							function decodeUrl(str) {
								if (typeof str === "undefined") return;
								var returnVal;
								try {
									returnVal = decodeURI(str);
								} catch (e) {
									throw {
										code: "D3140",
										stack: (/* @__PURE__ */ new Error()).stack,
										value: str,
										functionName: "decodeUrl"
									};
								}
								return returnVal;
							}
							/**
							* Split a string into an array of substrings
							* @param {String} str - string
							* @param {String} separator - the token or regex that splits the string
							* @param {Integer} [limit] - max number of substrings
							* @returns {Array} The array of string
							*/
							async function split(str, separator, limit) {
								if (typeof str === "undefined") return;
								if (limit < 0) throw {
									code: "D3020",
									stack: (/* @__PURE__ */ new Error()).stack,
									value: limit,
									index: 3
								};
								var result = [];
								if (typeof limit === "undefined" || limit > 0) {
									if (typeof separator === "string") result = str.split(separator, limit);
									else {
										var count = 0;
										var matches = await evaluateMatcher(separator, str);
										if (typeof matches !== "undefined") {
											var start = 0;
											while (typeof matches !== "undefined" && (typeof limit === "undefined" || count < limit)) {
												result.push(str.substring(start, matches.start));
												start = matches.end;
												matches = await evaluateMatcher(matches.next);
												count++;
											}
											if (typeof limit === "undefined" || count < limit) result.push(str.substring(start));
										} else result.push(str);
									}
								}
								return result;
							}
							/**
							* Join an array of strings
							* @param {Array} strs - array of string
							* @param {String} [separator] - the token that splits the string
							* @returns {String} The concatenated string
							*/
							function join(strs, separator) {
								if (typeof strs === "undefined") return;
								if (typeof separator === "undefined") separator = "";
								return strs.join(separator);
							}
							/**
							* Formats a number into a decimal string representation using XPath 3.1 F&O fn:format-number spec
							* @param {number} value - number to format
							* @param {String} picture - picture string definition
							* @param {Object} [options] - override locale defaults
							* @returns {String} The formatted string
							*/
							function formatNumber(value, picture, options) {
								if (typeof value === "undefined") return;
								var properties = {
									"decimal-separator": ".",
									"grouping-separator": ",",
									"exponent-separator": "e",
									"infinity": "Infinity",
									"minus-sign": "-",
									"NaN": "NaN",
									"percent": "%",
									"per-mille": "‰",
									"zero-digit": "0",
									"digit": "#",
									"pattern-separator": ";"
								};
								if (typeof options !== "undefined") Object.keys(options).forEach(function(key) {
									properties[key] = options[key];
								});
								var decimalDigitFamily = [];
								var zeroCharCode = properties["zero-digit"].charCodeAt(0);
								for (var ii = zeroCharCode; ii < zeroCharCode + 10; ii++) decimalDigitFamily.push(String.fromCharCode(ii));
								var activeChars = decimalDigitFamily.concat([
									properties["decimal-separator"],
									properties["exponent-separator"],
									properties["grouping-separator"],
									properties.digit,
									properties["pattern-separator"]
								]);
								var subPictures = picture.split(properties["pattern-separator"]);
								if (subPictures.length > 2) throw {
									code: "D3080",
									stack: (/* @__PURE__ */ new Error()).stack
								};
								var splitParts = function(subpicture) {
									var prefix = (function() {
										var ch;
										for (var ii = 0; ii < subpicture.length; ii++) {
											ch = subpicture.charAt(ii);
											if (activeChars.indexOf(ch) !== -1 && ch !== properties["exponent-separator"]) return subpicture.substring(0, ii);
										}
										return "";
									})();
									var suffix = (function() {
										var ch;
										for (var ii = subpicture.length - 1; ii >= 0; ii--) {
											ch = subpicture.charAt(ii);
											if (activeChars.indexOf(ch) !== -1 && ch !== properties["exponent-separator"]) return subpicture.substring(ii + 1);
										}
										return "";
									})();
									var activePart = subpicture.substring(prefix.length, subpicture.length - suffix.length);
									var mantissaPart;
									var exponentPart;
									var integerPart;
									var fractionalPart;
									var exponentPosition = subpicture.indexOf(properties["exponent-separator"], prefix.length);
									if (exponentPosition === -1 || exponentPosition > subpicture.length - suffix.length) {
										mantissaPart = activePart;
										exponentPart = void 0;
									} else {
										mantissaPart = activePart.substring(0, exponentPosition);
										exponentPart = activePart.substring(exponentPosition + 1);
									}
									var decimalPosition = mantissaPart.indexOf(properties["decimal-separator"]);
									if (decimalPosition === -1) {
										integerPart = mantissaPart;
										fractionalPart = suffix;
									} else {
										integerPart = mantissaPart.substring(0, decimalPosition);
										fractionalPart = mantissaPart.substring(decimalPosition + 1);
									}
									return {
										prefix,
										suffix,
										activePart,
										mantissaPart,
										exponentPart,
										integerPart,
										fractionalPart,
										subpicture
									};
								};
								var validate = function(parts) {
									var error;
									var ii;
									var subpicture = parts.subpicture;
									var decimalPos = subpicture.indexOf(properties["decimal-separator"]);
									if (decimalPos !== subpicture.lastIndexOf(properties["decimal-separator"])) error = "D3081";
									if (subpicture.indexOf(properties.percent) !== subpicture.lastIndexOf(properties.percent)) error = "D3082";
									if (subpicture.indexOf(properties["per-mille"]) !== subpicture.lastIndexOf(properties["per-mille"])) error = "D3083";
									if (subpicture.indexOf(properties.percent) !== -1 && subpicture.indexOf(properties["per-mille"]) !== -1) error = "D3084";
									var valid = false;
									for (ii = 0; ii < parts.mantissaPart.length; ii++) {
										var ch = parts.mantissaPart.charAt(ii);
										if (decimalDigitFamily.indexOf(ch) !== -1 || ch === properties.digit) {
											valid = true;
											break;
										}
									}
									if (!valid) error = "D3085";
									if (parts.activePart.split("").map(function(char) {
										return activeChars.indexOf(char) === -1 ? "p" : "a";
									}).join("").indexOf("p") !== -1) error = "D3086";
									if (decimalPos !== -1) {
										if (subpicture.charAt(decimalPos - 1) === properties["grouping-separator"] || subpicture.charAt(decimalPos + 1) === properties["grouping-separator"]) error = "D3087";
									} else if (parts.integerPart.charAt(parts.integerPart.length - 1) === properties["grouping-separator"]) error = "D3088";
									if (subpicture.indexOf(properties["grouping-separator"] + properties["grouping-separator"]) !== -1) error = "D3089";
									var optionalDigitPos = parts.integerPart.indexOf(properties.digit);
									if (optionalDigitPos !== -1 && parts.integerPart.substring(0, optionalDigitPos).split("").filter(function(char) {
										return decimalDigitFamily.indexOf(char) > -1;
									}).length > 0) error = "D3090";
									optionalDigitPos = parts.fractionalPart.lastIndexOf(properties.digit);
									if (optionalDigitPos !== -1 && parts.fractionalPart.substring(optionalDigitPos).split("").filter(function(char) {
										return decimalDigitFamily.indexOf(char) > -1;
									}).length > 0) error = "D3091";
									var exponentExists = typeof parts.exponentPart === "string";
									if (exponentExists && parts.exponentPart.length > 0 && (subpicture.indexOf(properties.percent) !== -1 || subpicture.indexOf(properties["per-mille"]) !== -1)) error = "D3092";
									if (exponentExists && (parts.exponentPart.length === 0 || parts.exponentPart.split("").filter(function(char) {
										return decimalDigitFamily.indexOf(char) === -1;
									}).length > 0)) error = "D3093";
									if (error) throw {
										code: error,
										stack: (/* @__PURE__ */ new Error()).stack
									};
								};
								var analyse = function(parts) {
									var getGroupingPositions = function(part, toLeft) {
										var positions = [];
										var groupingPosition = part.indexOf(properties["grouping-separator"]);
										while (groupingPosition !== -1) {
											var charsToTheRight = (toLeft ? part.substring(0, groupingPosition) : part.substring(groupingPosition)).split("").filter(function(char) {
												return decimalDigitFamily.indexOf(char) !== -1 || char === properties.digit;
											}).length;
											positions.push(charsToTheRight);
											groupingPosition = parts.integerPart.indexOf(properties["grouping-separator"], groupingPosition + 1);
										}
										return positions;
									};
									var integerPartGroupingPositions = getGroupingPositions(parts.integerPart);
									var regular = function(indexes) {
										if (indexes.length === 0) return 0;
										var gcd = function(a, b) {
											return b === 0 ? a : gcd(b, a % b);
										};
										var factor = indexes.reduce(gcd);
										for (var index = 1; index <= indexes.length; index++) if (indexes.indexOf(index * factor) === -1) return 0;
										return factor;
									};
									var regularGrouping = regular(integerPartGroupingPositions);
									var fractionalPartGroupingPositions = getGroupingPositions(parts.fractionalPart, true);
									var minimumIntegerPartSize = parts.integerPart.split("").filter(function(char) {
										return decimalDigitFamily.indexOf(char) !== -1;
									}).length;
									var scalingFactor = minimumIntegerPartSize;
									var fractionalPartArray = parts.fractionalPart.split("");
									var minimumFactionalPartSize = fractionalPartArray.filter(function(char) {
										return decimalDigitFamily.indexOf(char) !== -1;
									}).length;
									var maximumFactionalPartSize = fractionalPartArray.filter(function(char) {
										return decimalDigitFamily.indexOf(char) !== -1 || char === properties.digit;
									}).length;
									var exponentPresent = typeof parts.exponentPart === "string";
									if (minimumIntegerPartSize === 0 && maximumFactionalPartSize === 0) {
										if (exponentPresent) {
											minimumFactionalPartSize = 1;
											maximumFactionalPartSize = 1;
										} else minimumIntegerPartSize = 1;
									}
									if (exponentPresent && minimumIntegerPartSize === 0 && parts.integerPart.indexOf(properties.digit) !== -1) minimumIntegerPartSize = 1;
									if (minimumIntegerPartSize === 0 && minimumFactionalPartSize === 0) minimumFactionalPartSize = 1;
									var minimumExponentSize = 0;
									if (exponentPresent) minimumExponentSize = parts.exponentPart.split("").filter(function(char) {
										return decimalDigitFamily.indexOf(char) !== -1;
									}).length;
									return {
										integerPartGroupingPositions,
										regularGrouping,
										minimumIntegerPartSize,
										scalingFactor,
										prefix: parts.prefix,
										fractionalPartGroupingPositions,
										minimumFactionalPartSize,
										maximumFactionalPartSize,
										minimumExponentSize,
										suffix: parts.suffix,
										picture: parts.subpicture
									};
								};
								var parts = subPictures.map(splitParts);
								parts.forEach(validate);
								var variables = parts.map(analyse);
								var minus_sign = properties["minus-sign"];
								var zero_digit = properties["zero-digit"];
								var decimal_separator = properties["decimal-separator"];
								var grouping_separator = properties["grouping-separator"];
								if (variables.length === 1) {
									variables.push(JSON.parse(JSON.stringify(variables[0])));
									variables[1].prefix = minus_sign + variables[1].prefix;
								}
								var pic;
								if (value >= 0) pic = variables[0];
								else pic = variables[1];
								var adjustedNumber;
								if (pic.picture.indexOf(properties.percent) !== -1) adjustedNumber = value * 100;
								else if (pic.picture.indexOf(properties["per-mille"]) !== -1) adjustedNumber = value * 1e3;
								else adjustedNumber = value;
								var mantissa;
								var exponent;
								if (pic.minimumExponentSize === 0) mantissa = adjustedNumber;
								else {
									var maxMantissa = Math.pow(10, pic.scalingFactor);
									var minMantissa = Math.pow(10, pic.scalingFactor - 1);
									mantissa = adjustedNumber;
									exponent = 0;
									if (mantissa !== 0) {
										while (Math.abs(mantissa) < minMantissa) {
											mantissa *= 10;
											exponent -= 1;
										}
										while (Math.abs(mantissa) > maxMantissa) {
											mantissa /= 10;
											exponent += 1;
										}
									}
								}
								var roundedNumber = round(mantissa, pic.maximumFactionalPartSize);
								var makeString = function(value, dp) {
									var str = Math.abs(value).toFixed(dp);
									if (zero_digit !== "0") str = str.split("").map(function(digit) {
										if (digit >= "0" && digit <= "9") return decimalDigitFamily[digit.charCodeAt(0) - 48];
										else return digit;
									}).join("");
									return str;
								};
								var stringValue = makeString(roundedNumber, pic.maximumFactionalPartSize);
								var decimalPos = stringValue.indexOf(".");
								if (decimalPos === -1) stringValue = stringValue + decimal_separator;
								else stringValue = stringValue.replace(".", decimal_separator);
								while (stringValue.charAt(0) === zero_digit) stringValue = stringValue.substring(1);
								while (stringValue.charAt(stringValue.length - 1) === zero_digit) stringValue = stringValue.substring(0, stringValue.length - 1);
								decimalPos = stringValue.indexOf(decimal_separator);
								var padLeft = pic.minimumIntegerPartSize - decimalPos;
								var padRight = pic.minimumFactionalPartSize - (stringValue.length - decimalPos - 1);
								stringValue = (padLeft > 0 ? new Array(padLeft + 1).join(zero_digit) : "") + stringValue;
								stringValue = stringValue + (padRight > 0 ? new Array(padRight + 1).join(zero_digit) : "");
								decimalPos = stringValue.indexOf(decimal_separator);
								if (pic.regularGrouping > 0) {
									var groupCount = Math.floor((decimalPos - 1) / pic.regularGrouping);
									for (var group = 1; group <= groupCount; group++) stringValue = [
										stringValue.slice(0, decimalPos - group * pic.regularGrouping),
										grouping_separator,
										stringValue.slice(decimalPos - group * pic.regularGrouping)
									].join("");
								} else pic.integerPartGroupingPositions.forEach(function(pos) {
									stringValue = [
										stringValue.slice(0, decimalPos - pos),
										grouping_separator,
										stringValue.slice(decimalPos - pos)
									].join("");
									decimalPos++;
								});
								decimalPos = stringValue.indexOf(decimal_separator);
								pic.fractionalPartGroupingPositions.forEach(function(pos) {
									stringValue = [
										stringValue.slice(0, pos + decimalPos + 1),
										grouping_separator,
										stringValue.slice(pos + decimalPos + 1)
									].join("");
								});
								decimalPos = stringValue.indexOf(decimal_separator);
								if (pic.picture.indexOf(decimal_separator) === -1 || decimalPos === stringValue.length - 1) stringValue = stringValue.substring(0, stringValue.length - 1);
								if (typeof exponent !== "undefined") {
									var stringExponent = makeString(exponent, 0);
									padLeft = pic.minimumExponentSize - stringExponent.length;
									if (padLeft > 0) stringExponent = new Array(padLeft + 1).join(zero_digit) + stringExponent;
									stringValue = stringValue + properties["exponent-separator"] + (exponent < 0 ? minus_sign : "") + stringExponent;
								}
								stringValue = pic.prefix + stringValue + pic.suffix;
								return stringValue;
							}
							/**
							* Converts a number to a string using a specified number base
							* @param {number} value - the number to convert
							* @param {number} [radix] - the number base; must be between 2 and 36. Defaults to 10
							* @returns {string} - the converted string
							*/
							function formatBase(value, radix) {
								if (typeof value === "undefined") return;
								value = round(value);
								if (typeof radix === "undefined") radix = 10;
								else radix = round(radix);
								if (radix < 2 || radix > 36) throw {
									code: "D3100",
									stack: (/* @__PURE__ */ new Error()).stack,
									value: radix
								};
								return value.toString(radix);
							}
							/**
							* Cast argument to number
							* @param {Object} arg - Argument
							* @returns {Number} numeric value of argument
							*/
							function number(arg) {
								var result;
								if (typeof arg === "undefined") return;
								if (typeof arg === "number") result = arg;
								else if (typeof arg === "string" && /^-?[0-9]+(\.[0-9]+)?([Ee][-+]?[0-9]+)?$/.test(arg) && !isNaN(parseFloat(arg)) && isFinite(arg)) result = parseFloat(arg);
								else if (typeof arg === "string" && /^(0[xX][0-9A-Fa-f]+)|(0[oO][0-7]+)|(0[bB][0-1]+)$/.test(arg)) result = Number(arg);
								else if (arg === true) result = 1;
								else if (arg === false) result = 0;
								else throw {
									code: "D3030",
									value: arg,
									stack: (/* @__PURE__ */ new Error()).stack,
									index: 1
								};
								return result;
							}
							/**
							* Absolute value of a number
							* @param {Number} arg - Argument
							* @returns {Number} absolute value of argument
							*/
							function abs(arg) {
								var result;
								if (typeof arg === "undefined") return;
								result = Math.abs(arg);
								return result;
							}
							/**
							* Rounds a number down to integer
							* @param {Number} arg - Argument
							* @returns {Number} rounded integer
							*/
							function floor(arg) {
								var result;
								if (typeof arg === "undefined") return;
								result = Math.floor(arg);
								return result;
							}
							/**
							* Rounds a number up to integer
							* @param {Number} arg - Argument
							* @returns {Number} rounded integer
							*/
							function ceil(arg) {
								var result;
								if (typeof arg === "undefined") return;
								result = Math.ceil(arg);
								return result;
							}
							/**
							* Round to half even
							* @param {Number} arg - Argument
							* @param {Number} [precision] - number of decimal places
							* @returns {Number} rounded integer
							*/
							function round(arg, precision) {
								var result;
								if (typeof arg === "undefined") return;
								if (precision) {
									var value = arg.toString().split("e");
									arg = +(value[0] + "e" + (value[1] ? +value[1] + precision : precision));
								}
								result = Math.round(arg);
								var diff = result - arg;
								if (Math.abs(diff) === .5 && Math.abs(result % 2) === 1) result = result - 1;
								if (precision) {
									value = result.toString().split("e");
									/* istanbul ignore next */
									result = +(value[0] + "e" + (value[1] ? +value[1] - precision : -precision));
								}
								if (Object.is(result, -0)) result = 0;
								return result;
							}
							/**
							* Square root of number
							* @param {Number} arg - Argument
							* @returns {Number} square root
							*/
							function sqrt(arg) {
								var result;
								if (typeof arg === "undefined") return;
								if (arg < 0) throw {
									stack: (/* @__PURE__ */ new Error()).stack,
									code: "D3060",
									index: 1,
									value: arg
								};
								result = Math.sqrt(arg);
								return result;
							}
							/**
							* Raises number to the power of the second number
							* @param {Number} arg - the base
							* @param {Number} exp - the exponent
							* @returns {Number} rounded integer
							*/
							function power(arg, exp) {
								var result;
								if (typeof arg === "undefined") return;
								result = Math.pow(arg, exp);
								if (!isFinite(result)) throw {
									stack: (/* @__PURE__ */ new Error()).stack,
									code: "D3061",
									index: 1,
									value: arg,
									exp
								};
								return result;
							}
							/**
							* Returns a random number 0 <= n < 1
							* @returns {number} random number
							*/
							function random() {
								return Math.random();
							}
							/**
							* Evaluate an input and return a boolean
							* @param {*} arg - Arguments
							* @returns {boolean} Boolean
							*/
							function boolean(arg) {
								if (typeof arg === "undefined") return;
								var result = false;
								if (Array.isArray(arg)) {
									if (arg.length === 1) result = boolean(arg[0]);
									else if (arg.length > 1) result = arg.filter(function(val) {
										return boolean(val);
									}).length > 0;
								} else if (typeof arg === "string") {
									if (arg.length > 0) result = true;
								} else if (isNumeric(arg)) {
									if (arg !== 0) result = true;
								} else if (arg !== null && typeof arg === "object" && !isFunction(arg)) {
									if (Object.keys(arg).length > 0) result = true;
								} else if (typeof arg === "boolean" && arg === true) result = true;
								return result;
							}
							/**
							* returns the Boolean NOT of the arg
							* @param {*} arg - argument
							* @returns {boolean} - NOT arg
							*/
							function not(arg) {
								if (typeof arg === "undefined") return;
								return !boolean(arg);
							}
							/**
							* Helper function to build the arguments to be supplied to the function arg of the
							* HOFs map, filter, each, sift and single
							* @param {function} func - the function to be invoked
							* @param {*} arg1 - the first (required) arg - the value
							* @param {*} arg2 - the second (optional) arg - the position (index or key)
							* @param {*} arg3 - the third (optional) arg - the whole structure (array or object)
							* @returns {*[]} the argument list
							*/
							function hofFuncArgs(func, arg1, arg2, arg3) {
								var func_args = [arg1];
								var length = getFunctionArity(func);
								if (length >= 2) func_args.push(arg2);
								if (length >= 3) func_args.push(arg3);
								return func_args;
							}
							/**
							* Create a map from an array of arguments
							* @param {Array} [arr] - array to map over
							* @param {Function} func - function to apply
							* @returns {Array} Map array
							*/
							async function map(arr, func) {
								if (typeof arr === "undefined") return;
								var result = this.createSequence();
								for (var i = 0; i < arr.length; i++) {
									var func_args = hofFuncArgs(func, arr[i], i, arr);
									var res = await func.apply(this, func_args);
									if (typeof res !== "undefined") result.push(res);
								}
								return result;
							}
							/**
							* Create a map from an array of arguments
							* @param {Array} [arr] - array to filter
							* @param {Function} func - predicate function
							* @returns {Array} Map array
							*/
							async function filter(arr, func) {
								if (typeof arr === "undefined") return;
								var result = this.createSequence();
								for (var i = 0; i < arr.length; i++) {
									var entry = arr[i];
									var func_args = hofFuncArgs(func, entry, i, arr);
									if (boolean(await func.apply(this, func_args))) result.push(entry);
								}
								return result;
							}
							/**
							* Given an array, find the single element matching a specified condition
							* Throws an exception if the number of matching elements is not exactly one
							* @param {Array} [arr] - array to filter
							* @param {Function} [func] - predicate function
							* @returns {*} Matching element
							*/
							async function single(arr, func) {
								if (typeof arr === "undefined") return;
								var hasFoundMatch = false;
								var result;
								for (var i = 0; i < arr.length; i++) {
									var entry = arr[i];
									var positiveResult = true;
									if (typeof func !== "undefined") {
										var func_args = hofFuncArgs(func, entry, i, arr);
										positiveResult = boolean(await func.apply(this, func_args));
									}
									if (positiveResult) {
										if (!hasFoundMatch) {
											result = entry;
											hasFoundMatch = true;
										} else throw {
											stack: (/* @__PURE__ */ new Error()).stack,
											code: "D3138",
											index: i
										};
									}
								}
								if (!hasFoundMatch) throw {
									stack: (/* @__PURE__ */ new Error()).stack,
									code: "D3139"
								};
								return result;
							}
							/**
							* Convolves (zips) each value from a set of arrays
							* @param {Array} [args] - arrays to zip
							* @returns {Array} Zipped array
							*/
							function zip() {
								var result = [];
								var args = Array.prototype.slice.call(arguments);
								var length = Math.min.apply(Math, args.map(function(arg) {
									if (Array.isArray(arg)) return arg.length;
									return 0;
								}));
								for (var i = 0; i < length; i++) {
									var tuple = args.map((arg) => {
										return arg[i];
									});
									result.push(tuple);
								}
								return result;
							}
							/**
							* Fold left function
							* @param {Array} sequence - Sequence
							* @param {Function} func - Function
							* @param {Object} init - Initial value
							* @returns {*} Result
							*/
							async function foldLeft(sequence, func, init) {
								if (typeof sequence === "undefined") return;
								var result;
								var arity = getFunctionArity(func);
								if (arity < 2) throw {
									stack: (/* @__PURE__ */ new Error()).stack,
									code: "D3050",
									index: 1
								};
								var index;
								if (typeof init === "undefined" && sequence.length > 0) {
									result = sequence[0];
									index = 1;
								} else {
									result = init;
									index = 0;
								}
								while (index < sequence.length) {
									var args = [result, sequence[index]];
									if (arity >= 3) args.push(index);
									if (arity >= 4) args.push(sequence);
									result = await func.apply(this, args);
									index++;
								}
								return result;
							}
							/**
							* Return keys for an object
							* @param {Object} arg - Object
							* @returns {Array} Array of keys
							*/
							function keys(arg) {
								var result = this.createSequence();
								if (Array.isArray(arg)) {
									var merge = Object.create(null);
									for (var ii = 0; ii < arg.length; ii++) keys.call(this, arg[ii]).forEach(function(key) {
										merge[key] = true;
									});
									result = keys.call(this, merge);
								} else if (arg !== null && typeof arg === "object" && !isFunction(arg)) Object.keys(arg).forEach((key) => result.push(key));
								return result;
							}
							/**
							* Return value from an object for a given key
							* @param {Object} input - Object/Array
							* @param {String} key - Key in object
							* @returns {*} Value of key in object
							*/
							function lookup(input, key) {
								var result;
								if (Array.isArray(input)) {
									result = this.createSequence();
									for (var ii = 0; ii < input.length; ii++) {
										var res = lookup.call(this, input[ii], key);
										if (typeof res !== "undefined") {
											if (Array.isArray(res)) res.forEach((val) => result.push(val));
											else result.push(res);
										}
									}
								} else if (input !== null && typeof input === "object" && Object.prototype.hasOwnProperty.call(input, key) && !isFunction(input)) result = input[key];
								return result;
							}
							/**
							* Append second argument to first
							* @param {Array|Object} arg1 - First argument
							* @param {Array|Object} arg2 - Second argument
							* @returns {*} Appended arguments
							*/
							function append(arg1, arg2) {
								if (typeof arg1 === "undefined") return arg2;
								if (typeof arg2 === "undefined") return arg1;
								if (!Array.isArray(arg1)) arg1 = this.createSequence(arg1);
								if (!Array.isArray(arg2)) arg2 = [arg2];
								const size = arg1.length + arg2.length;
								if (this.options && size > this.options.sequence) throw {
									code: "D2015",
									stack: (/* @__PURE__ */ new Error()).stack,
									value: size
								};
								return arg1.concat(arg2);
							}
							/**
							* Determines if the argument is undefined
							* @param {*} arg - argument
							* @returns {boolean} False if argument undefined, otherwise true
							*/
							function exists(arg) {
								if (typeof arg === "undefined") return false;
								else return true;
							}
							/**
							* Splits an object into an array of object with one property each
							* @param {*} arg - the object to split
							* @returns {*} - the array
							*/
							function spread(arg) {
								var result = this.createSequence();
								if (Array.isArray(arg)) for (var ii = 0; ii < arg.length; ii++) result = append.call(this, result, spread.call(this, arg[ii]));
								else if (arg !== null && typeof arg === "object" && !isLambda(arg)) for (const key of Object.keys(arg)) {
									var obj = Object.create(null);
									obj[key] = arg[key];
									result.push(obj);
								}
								else result = arg;
								return result;
							}
							/**
							* Merges an array of objects into a single object.  Duplicate properties are
							* overridden by entries later in the array
							* @param {*} arg - the objects to merge
							* @returns {*} - the object
							*/
							function merge(arg) {
								if (typeof arg === "undefined") return;
								var result = Object.create(null);
								arg.forEach(function(obj) {
									for (const prop of Object.keys(obj)) result[prop] = obj[prop];
								});
								return result;
							}
							/**
							* Reverses the order of items in an array
							* @param {Array} arr - the array to reverse
							* @returns {Array} - the reversed array
							*/
							function reverse(arr) {
								if (typeof arr === "undefined") return;
								if (arr.length <= 1) return arr;
								var length = arr.length;
								var result = new Array(length);
								for (var i = 0; i < length; i++) result[length - i - 1] = arr[i];
								return result;
							}
							/**
							*
							* @param {*} obj - the input object to iterate over
							* @param {*} func - the function to apply to each key/value pair
							* @returns {Array} - the resultant array
							*/
							async function each(obj, func) {
								var result = this.createSequence();
								for (const key of Object.keys(obj)) {
									var func_args = hofFuncArgs(func, obj[key], key, obj);
									var val = await func.apply(this, func_args);
									if (typeof val !== "undefined") result.push(val);
								}
								return result;
							}
							/**
							*
							* @param {string} [message] - the message to attach to the error
							* @throws custom error with code 'D3137'
							*/
							function error(message) {
								throw {
									code: "D3137",
									stack: (/* @__PURE__ */ new Error()).stack,
									message: message || "$error() function evaluated"
								};
							}
							/**
							*
							* @param {boolean} condition - the condition to evaluate
							* @param {string} [message] - the message to attach to the error
							* @throws custom error with code 'D3137'
							* @returns {undefined}
							*/
							function assert(condition, message) {
								if (!condition) throw {
									code: "D3141",
									stack: (/* @__PURE__ */ new Error()).stack,
									message: message || "$assert() statement failed"
								};
							}
							/**
							*
							* @param {*} [value] - the input to which the type will be checked
							* @returns {string} - the type of the input
							*/
							function type(value) {
								if (value === void 0) return;
								if (value === null) return "null";
								if (isNumeric(value)) return "number";
								if (typeof value === "string") return "string";
								if (typeof value === "boolean") return "boolean";
								if (Array.isArray(value)) return "array";
								if (isFunction(value)) return "function";
								return "object";
							}
							/**
							* Implements the merge sort (stable) with optional comparator function
							*
							* @param {Array} arr - the array to sort
							* @param {*} comparator - comparator function
							* @returns {Array} - sorted array
							*/
							async function sort(arr, comparator) {
								if (typeof arr === "undefined") return;
								if (arr.length <= 1) return arr;
								var comp;
								if (typeof comparator === "undefined") {
									if (!isArrayOfNumbers(arr) && !isArrayOfStrings(arr)) throw {
										stack: (/* @__PURE__ */ new Error()).stack,
										code: "D3070",
										index: 1
									};
									comp = async function(a, b) {
										return a > b;
									};
								} else comp = comparator;
								var merge = async function(l, r) {
									var merge_iter = async function(result, left, right) {
										if (left.length === 0) Array.prototype.push.apply(result, right);
										else if (right.length === 0) Array.prototype.push.apply(result, left);
										else if (await comp(left[0], right[0])) {
											result.push(right[0]);
											await merge_iter(result, left, right.slice(1));
										} else {
											result.push(left[0]);
											await merge_iter(result, left.slice(1), right);
										}
									};
									var merged = [];
									await merge_iter(merged, l, r);
									return merged;
								};
								var msort = async function(array) {
									if (!Array.isArray(array) || array.length <= 1) return array;
									else {
										var middle = Math.floor(array.length / 2);
										var left = array.slice(0, middle);
										var right = array.slice(middle);
										left = await msort(left);
										right = await msort(right);
										return await merge(left, right);
									}
								};
								return await msort(arr);
							}
							/**
							* Randomly shuffles the contents of an array
							* @param {Array} arr - the input array
							* @returns {Array} the shuffled array
							*/
							function shuffle(arr) {
								if (typeof arr === "undefined") return;
								if (arr.length <= 1) return arr;
								var result = new Array(arr.length);
								for (var i = 0; i < arr.length; i++) {
									var j = Math.floor(Math.random() * (i + 1));
									if (i !== j) result[i] = result[j];
									result[j] = arr[i];
								}
								return result;
							}
							/**
							* Returns the values that appear in a sequence, with duplicates eliminated.
							* @param {Array} arr - An array or sequence of values
							* @returns {Array} - sequence of distinct values
							*/
							function distinct(arr) {
								if (typeof arr === "undefined") return;
								if (!Array.isArray(arr) || arr.length <= 1) return arr;
								var results = isSequence(arr) ? this.createSequence() : [];
								for (var ii = 0; ii < arr.length; ii++) {
									var value = arr[ii];
									var includes = false;
									for (var jj = 0; jj < results.length; jj++) if (deepEquals(value, results[jj])) {
										includes = true;
										break;
									}
									if (!includes) results.push(value);
								}
								return results;
							}
							/**
							* Applies a predicate function to each key/value pair in an object, and returns an object containing
							* only the key/value pairs that passed the predicate
							*
							* @param {object} arg - the object to be sifted
							* @param {object} func - the predicate function (lambda or native)
							* @returns {object} - sifted object
							*/
							async function sift(arg, func) {
								var result = Object.create(null);
								for (const item of Object.keys(arg)) {
									var entry = arg[item];
									var func_args = hofFuncArgs(func, entry, item, arg);
									if (boolean(await func.apply(this, func_args))) result[item] = entry;
								}
								if (Object.keys(result).length === 0) result = void 0;
								return result;
							}
							return {
								sum,
								count,
								max,
								min,
								average,
								string,
								substring,
								substringBefore,
								substringAfter,
								lowercase,
								uppercase,
								length,
								trim,
								pad,
								match,
								contains,
								replace,
								split,
								join,
								formatNumber,
								formatBase,
								number,
								floor,
								ceil,
								round,
								abs,
								sqrt,
								power,
								random,
								boolean,
								not,
								map,
								zip,
								filter,
								single,
								foldLeft,
								sift,
								keys,
								lookup,
								append,
								exists,
								spread,
								merge,
								reverse,
								each,
								error,
								assert,
								type,
								sort,
								shuffle,
								distinct,
								base64encode,
								base64decode,
								encodeUrlComponent,
								encodeUrl,
								decodeUrlComponent,
								decodeUrl
							};
						})();
					}).call(this);
				}).call(this, typeof global !== "undefined" ? global : typeof self !== "undefined" ? self : typeof window !== "undefined" ? window : {});
			}, { "./utils": 6 }],
			3: [function(require, module, exports) {
				/**
				* © Copyright IBM Corp. 2016, 2017 All Rights Reserved
				*   Project name: JSONata
				*   This project is licensed under the MIT License, see LICENSE
				*/
				/**
				* @module JSONata
				* @description JSON query and transformation language
				*/
				var datetime = require("./datetime");
				var fn = require("./functions");
				var utils = require("./utils");
				var parser = require("./parser");
				var parseSignature = require("./signature");
				module.exports = (function() {
					"use strict";
					var isNumeric = utils.isNumeric;
					var isArrayOfStrings = utils.isArrayOfStrings;
					var isArrayOfNumbers = utils.isArrayOfNumbers;
					var isSequence = utils.isSequence;
					var isFunction = utils.isFunction;
					var isLambda = utils.isLambda;
					var isIterable = utils.isIterable;
					var isPromise = utils.isPromise;
					var getFunctionArity = utils.getFunctionArity;
					var isDeepEqual = utils.isDeepEqual;
					var staticFrame = createFrame(null);
					/**
					* Evaluate expression against input data
					* @param {Object} expr - JSONata expression
					* @param {Object} input - Input data to evaluate against
					* @param {Object} environment - Environment
					* @returns {*} Evaluated input data
					*/
					async function evaluate(expr, input, environment) {
						var result;
						environment.base.depth++;
						environment.base.guardrails();
						var entryCallback = environment.lookup(Symbol.for("jsonata.__evaluate_entry"));
						if (entryCallback) await entryCallback(expr, input, environment);
						switch (expr.type) {
							case "path":
								result = await evaluatePath(expr, input, environment);
								break;
							case "binary":
								result = await evaluateBinary(expr, input, environment);
								break;
							case "unary":
								result = await evaluateUnary(expr, input, environment);
								break;
							case "name":
								result = evaluateName(expr, input, environment);
								break;
							case "string":
							case "number":
							case "value":
								result = evaluateLiteral(expr, input, environment);
								break;
							case "wildcard":
								result = evaluateWildcard(expr, input, environment);
								break;
							case "descendant":
								result = evaluateDescendants(expr, input, environment);
								break;
							case "parent":
								result = environment.lookup(expr.slot.label);
								break;
							case "condition":
								result = await evaluateCondition(expr, input, environment);
								break;
							case "block":
								result = await evaluateBlock(expr, input, environment);
								break;
							case "bind":
								result = await evaluateBindExpression(expr, input, environment);
								break;
							case "regex":
								result = evaluateRegex(expr, input, environment);
								break;
							case "function":
								result = await evaluateFunction(expr, input, environment);
								break;
							case "variable":
								result = evaluateVariable(expr, input, environment);
								break;
							case "lambda":
								result = evaluateLambda(expr, input, environment);
								break;
							case "partial":
								result = await evaluatePartialApplication(expr, input, environment);
								break;
							case "apply":
								result = await evaluateApplyExpression(expr, input, environment);
								break;
							case "transform": result = evaluateTransformExpression(expr, input, environment);
						}
						if (Object.prototype.hasOwnProperty.call(expr, "predicate")) for (var ii = 0; ii < expr.predicate.length; ii++) result = await evaluateFilter(expr.predicate[ii].expr, result, environment);
						if (expr.type !== "path" && Object.prototype.hasOwnProperty.call(expr, "group")) result = await evaluateGroupExpression(expr.group, result, environment);
						var exitCallback = environment.lookup(Symbol.for("jsonata.__evaluate_exit"));
						if (exitCallback) await exitCallback(expr, input, environment, result);
						if (result && isSequence(result) && !result.tupleStream) {
							if (expr.keepArray) result.keepSingleton = true;
							if (result.length === 0) result = void 0;
							else if (result.length === 1) result = result.keepSingleton ? result : result[0];
						}
						environment.base.depth--;
						return result;
					}
					/**
					* Evaluate path expression against input data
					* @param {Object} expr - JSONata expression
					* @param {Object} input - Input data to evaluate against
					* @param {Object} environment - Environment
					* @returns {*} Evaluated input data
					*/
					async function evaluatePath(expr, input, environment) {
						var inputSequence;
						if (Array.isArray(input) && expr.steps[0].type !== "variable") inputSequence = input;
						else inputSequence = environment.base.createSequence(input);
						var resultSequence;
						var isTupleStream = false;
						var tupleBindings = void 0;
						for (var ii = 0; ii < expr.steps.length; ii++) {
							var step = expr.steps[ii];
							if (step.tuple) isTupleStream = true;
							if (ii === 0 && step.consarray) resultSequence = await evaluate(step, inputSequence, environment);
							else if (isTupleStream) tupleBindings = await evaluateTupleStep(step, inputSequence, tupleBindings, environment);
							else resultSequence = await evaluateStep(step, inputSequence, environment, ii === expr.steps.length - 1);
							if (!isTupleStream && (typeof resultSequence === "undefined" || resultSequence.length === 0)) break;
							if (typeof step.focus === "undefined") inputSequence = resultSequence;
						}
						if (isTupleStream) {
							if (expr.tuple) resultSequence = tupleBindings;
							else {
								resultSequence = environment.base.createSequence();
								for (ii = 0; ii < tupleBindings.length; ii++) resultSequence.push(tupleBindings[ii]["@"]);
							}
						}
						if (expr.keepSingletonArray) {
							if (Array.isArray(resultSequence) && resultSequence.cons && !resultSequence.sequence) resultSequence = environment.base.createSequence(resultSequence);
							resultSequence.keepSingleton = true;
						}
						if (Object.prototype.hasOwnProperty.call(expr, "group")) resultSequence = await evaluateGroupExpression(expr.group, isTupleStream ? tupleBindings : resultSequence, environment);
						return resultSequence;
					}
					function createFrameFromTuple(environment, tuple) {
						var frame = createFrame(environment);
						for (const prop of Object.keys(tuple)) frame.bind(prop, tuple[prop]);
						return frame;
					}
					/**
					* Evaluate a step within a path
					* @param {Object} expr - JSONata expression
					* @param {Object} input - Input data to evaluate against
					* @param {Object} environment - Environment
					* @param {boolean} lastStep - flag the last step in a path
					* @returns {*} Evaluated input data
					*/
					async function evaluateStep(expr, input, environment, lastStep) {
						var result;
						if (expr.type === "sort") {
							result = await evaluateSortExpression(expr, input, environment);
							if (expr.stages) result = await evaluateStages(expr.stages, result, environment);
							return result;
						}
						result = environment.base.createSequence();
						for (var ii = 0; ii < input.length; ii++) {
							var res = await evaluate(expr, input[ii], environment);
							if (expr.stages) for (var ss = 0; ss < expr.stages.length; ss++) res = await evaluateFilter(expr.stages[ss].expr, res, environment);
							if (typeof res !== "undefined") result.push(res);
						}
						var resultSequence = environment.base.createSequence();
						if (lastStep && result.length === 1 && Array.isArray(result[0]) && !isSequence(result[0])) resultSequence = result[0];
						else Array.prototype.forEach.call(result, function(res) {
							if (!Array.isArray(res) || res.cons) resultSequence.push(res);
							else Array.prototype.forEach.call(res, (val) => resultSequence.push(val));
						});
						return resultSequence;
					}
					async function evaluateStages(stages, input, environment) {
						var result = input;
						for (var ss = 0; ss < stages.length; ss++) {
							var stage = stages[ss];
							switch (stage.type) {
								case "filter":
									result = await evaluateFilter(stage.expr, result, environment);
									break;
								case "index": for (var ee = 0; ee < result.length; ee++) {
									var tuple = result[ee];
									tuple[stage.value] = ee;
								}
							}
						}
						return result;
					}
					/**
					* Evaluate a step within a path
					* @param {Object} expr - JSONata expression
					* @param {Object} input - Input data to evaluate against
					* @param {Object} tupleBindings - The tuple stream
					* @param {Object} environment - Environment
					* @returns {*} Evaluated input data
					*/
					async function evaluateTupleStep(expr, input, tupleBindings, environment) {
						var result;
						if (expr.type === "sort") {
							if (tupleBindings) result = await evaluateSortExpression(expr, tupleBindings, environment);
							else {
								var sorted = await evaluateSortExpression(expr, input, environment);
								result = environment.base.createSequence();
								result.tupleStream = true;
								for (var ss = 0; ss < sorted.length; ss++) {
									var tuple = { "@": sorted[ss] };
									tuple[expr.index] = ss;
									result.push(tuple);
								}
							}
							if (expr.stages) result = await evaluateStages(expr.stages, result, environment);
							return result;
						}
						result = environment.base.createSequence();
						result.tupleStream = true;
						var stepEnv = environment;
						if (tupleBindings === void 0) tupleBindings = input.map((item) => {
							return { "@": item };
						});
						for (var ee = 0; ee < tupleBindings.length; ee++) {
							stepEnv = createFrameFromTuple(environment, tupleBindings[ee]);
							var res = await evaluate(expr, tupleBindings[ee]["@"], stepEnv);
							if (typeof res !== "undefined") {
								if (!Array.isArray(res)) res = [res];
								for (var bb = 0; bb < res.length; bb++) {
									tuple = Object.create(null);
									Object.assign(tuple, tupleBindings[ee]);
									if (res.tupleStream) Object.assign(tuple, res[bb]);
									else {
										if (expr.focus) {
											tuple[expr.focus] = res[bb];
											tuple["@"] = tupleBindings[ee]["@"];
										} else tuple["@"] = res[bb];
										if (expr.index) tuple[expr.index] = bb;
										if (expr.ancestor) tuple[expr.ancestor.label] = tupleBindings[ee]["@"];
									}
									result.push(tuple);
								}
							}
						}
						if (expr.stages) result = await evaluateStages(expr.stages, result, environment);
						return result;
					}
					/**
					* Apply filter predicate to input data
					* @param {Object} predicate - filter expression
					* @param {Object} input - Input data to apply predicates against
					* @param {Object} environment - Environment
					* @returns {*} Result after applying predicates
					*/
					async function evaluateFilter(predicate, input, environment) {
						var results = environment.base.createSequence();
						if (input && input.tupleStream) results.tupleStream = true;
						if (!Array.isArray(input)) input = environment.base.createSequence(input);
						if (predicate.type === "number") {
							var index = Math.floor(predicate.value);
							if (index < 0) index = input.length + index;
							var item = await input[index];
							if (typeof item !== "undefined") {
								if (Array.isArray(item)) results = item;
								else results.push(item);
							}
						} else for (index = 0; index < input.length; index++) {
							var item = input[index];
							var context = item;
							var env = environment;
							if (input.tupleStream) {
								context = item["@"];
								env = createFrameFromTuple(environment, item);
							}
							var res = await evaluate(predicate, context, env);
							if (isNumeric(res)) res = [res];
							if (isArrayOfNumbers(res)) Array.prototype.forEach.call(res, function(ires) {
								var ii = Math.floor(ires);
								if (ii < 0) ii = input.length + ii;
								if (ii === index) results.push(item);
							});
							else if (fn.boolean(res)) results.push(item);
						}
						return results;
					}
					/**
					* Evaluate binary expression against input data
					* @param {Object} expr - JSONata expression
					* @param {Object} input - Input data to evaluate against
					* @param {Object} environment - Environment
					* @returns {*} Evaluated input data
					*/
					async function evaluateBinary(expr, input, environment) {
						var result;
						var lhs = await evaluate(expr.lhs, input, environment);
						var op = expr.value;
						var evalrhs = async () => await evaluate(expr.rhs, input, environment);
						if (op === "and" || op === "or") try {
							return await evaluateBooleanExpression(lhs, evalrhs, op);
						} catch (err) {
							err.position = expr.position;
							err.token = op;
							throw err;
						}
						var rhs = await evalrhs();
						try {
							switch (op) {
								case "+":
								case "-":
								case "*":
								case "/":
								case "%":
									result = evaluateNumericExpression(lhs, rhs, op);
									break;
								case "=":
								case "!=":
									result = evaluateEqualityExpression(lhs, rhs, op);
									break;
								case "<":
								case "<=":
								case ">":
								case ">=":
									result = evaluateComparisonExpression(lhs, rhs, op);
									break;
								case "&":
									result = evaluateStringConcat(lhs, rhs);
									break;
								case "..":
									result = evaluateRangeExpression(lhs, rhs, environment);
									break;
								case "in": result = evaluateIncludesExpression(lhs, rhs);
							}
						} catch (err) {
							err.position = expr.position;
							err.token = op;
							throw err;
						}
						return result;
					}
					/**
					* Evaluate unary expression against input data
					* @param {Object} expr - JSONata expression
					* @param {Object} input - Input data to evaluate against
					* @param {Object} environment - Environment
					* @returns {*} Evaluated input data
					*/
					async function evaluateUnary(expr, input, environment) {
						var result;
						var focus = {
							options: environment.base.options,
							createSequence: environment.base.createSequence
						};
						switch (expr.value) {
							case "-":
								result = await evaluate(expr.expression, input, environment);
								if (typeof result === "undefined") result = void 0;
								else if (isNumeric(result)) result = -result;
								else throw {
									code: "D1002",
									stack: (/* @__PURE__ */ new Error()).stack,
									position: expr.position,
									token: expr.value,
									value: result
								};
								break;
							case "[":
								result = [];
								let generators = await Promise.all(expr.expressions.map(async (item, idx) => {
									environment.isParallelCall = idx > 0;
									return [item, await evaluate(item, input, environment)];
								}));
								for (let generator of generators) {
									var [item, value] = generator;
									if (typeof value !== "undefined") {
										if (item.value === "[") result.push(value);
										else result = fn.append.call(focus, result, value);
									}
								}
								if (expr.consarray) Object.defineProperty(result, "cons", {
									enumerable: false,
									configurable: false,
									value: true
								});
								break;
							case "{": result = await evaluateGroupExpression(expr, input, environment);
						}
						return result;
					}
					/**
					* Evaluate name object against input data
					* @param {Object} expr - JSONata expression
					* @param {Object} input - Input data to evaluate against
					* @param {Object} environment - Environment
					* @returns {*} Evaluated input data
					*/
					function evaluateName(expr, input, environment) {
						var focus = { createSequence: environment.base.createSequence };
						return fn.lookup.call(focus, input, expr.value);
					}
					/**
					* Evaluate literal against input data
					* @param {Object} expr - JSONata expression
					* @returns {*} Evaluated input data
					*/
					function evaluateLiteral(expr) {
						return expr.value;
					}
					/**
					* Evaluate wildcard against input data
					* @param {Object} expr - JSONata expression
					* @param {Object} input - Input data to evaluate against
					* @returns {*} Evaluated input data
					*/
					function evaluateWildcard(expr, input, environment) {
						var focus = {
							options: environment.base.options,
							createSequence: environment.base.createSequence
						};
						var results = focus.createSequence();
						if (Array.isArray(input) && input.outerWrapper && input.length > 0) input = input[0];
						if (input !== null && typeof input === "object" && !isFunction(input)) Object.keys(input).forEach(function(key) {
							var value = input[key];
							if (Array.isArray(value)) {
								value = flatten(value);
								results = fn.append.call(focus, results, value);
							} else results.push(value);
						});
						return results;
					}
					/**
					* Returns a flattened array
					* @param {Array} arg - the array to be flatten
					* @param {Array} flattened - carries the flattened array - if not defined, will initialize to []
					* @returns {Array} - the flattened array
					*/
					function flatten(arg, flattened) {
						if (typeof flattened === "undefined") flattened = [];
						if (Array.isArray(arg)) Array.prototype.forEach.call(arg, function(item) {
							flatten(item, flattened);
						});
						else flattened.push(arg);
						return flattened;
					}
					/**
					* Evaluate descendants against input data
					* @param {Object} expr - JSONata expression
					* @param {Object} input - Input data to evaluate against
					* @returns {*} Evaluated input data
					*/
					function evaluateDescendants(expr, input, environment) {
						var result;
						var resultSequence = environment.base.createSequence();
						if (typeof input !== "undefined") {
							recurseDescendants(input, resultSequence);
							if (resultSequence.length === 1) result = resultSequence[0];
							else result = resultSequence;
						}
						return result;
					}
					/**
					* Recurse through descendants
					* @param {Object} input - Input data
					* @param {Object} results - Results
					*/
					function recurseDescendants(input, results) {
						if (!Array.isArray(input)) results.push(input);
						if (Array.isArray(input)) Array.prototype.forEach.call(input, function(member) {
							recurseDescendants(member, results);
						});
						else if (input !== null && typeof input === "object" && !isFunction(input)) Object.keys(input).forEach(function(key) {
							recurseDescendants(input[key], results);
						});
					}
					/**
					* Evaluate numeric expression against input data
					* @param {Object} lhs - LHS value
					* @param {Object} rhs - RHS value
					* @param {Object} op - opcode
					* @returns {*} Result
					*/
					function evaluateNumericExpression(lhs, rhs, op) {
						var result;
						if (typeof lhs !== "undefined" && !isNumeric(lhs)) throw {
							code: "T2001",
							stack: (/* @__PURE__ */ new Error()).stack,
							value: lhs
						};
						if (typeof rhs !== "undefined" && !isNumeric(rhs)) throw {
							code: "T2002",
							stack: (/* @__PURE__ */ new Error()).stack,
							value: rhs
						};
						if (typeof lhs === "undefined" || typeof rhs === "undefined") return result;
						switch (op) {
							case "+":
								result = lhs + rhs;
								break;
							case "-":
								result = lhs - rhs;
								break;
							case "*":
								result = lhs * rhs;
								break;
							case "/":
								result = lhs / rhs;
								break;
							case "%": result = lhs % rhs;
						}
						return result;
					}
					/**
					* Evaluate equality expression against input data
					* @param {Object} lhs - LHS value
					* @param {Object} rhs - RHS value
					* @param {Object} op - opcode
					* @returns {*} Result
					*/
					function evaluateEqualityExpression(lhs, rhs, op) {
						var result;
						if (typeof lhs === "undefined" || typeof rhs === "undefined") return false;
						switch (op) {
							case "=":
								result = isDeepEqual(lhs, rhs);
								break;
							case "!=": result = !isDeepEqual(lhs, rhs);
						}
						return result;
					}
					/**
					* Evaluate comparison expression against input data
					* @param {Object} lhs - LHS value
					* @param {Object} rhs - RHS value
					* @param {Object} op - opcode
					* @returns {*} Result
					*/
					function evaluateComparisonExpression(lhs, rhs, op) {
						var result;
						var ltype = typeof lhs;
						var rtype = typeof rhs;
						if (!(ltype === "undefined" || ltype === "string" || ltype === "number") || !(rtype === "undefined" || rtype === "string" || rtype === "number")) throw {
							code: "T2010",
							stack: (/* @__PURE__ */ new Error()).stack,
							value: !(ltype === "string" || ltype === "number") ? lhs : rhs
						};
						if (ltype === "undefined" || rtype === "undefined") return;
						if (ltype !== rtype) throw {
							code: "T2009",
							stack: (/* @__PURE__ */ new Error()).stack,
							value: lhs,
							value2: rhs
						};
						switch (op) {
							case "<":
								result = lhs < rhs;
								break;
							case "<=":
								result = lhs <= rhs;
								break;
							case ">":
								result = lhs > rhs;
								break;
							case ">=": result = lhs >= rhs;
						}
						return result;
					}
					/**
					* Inclusion operator - in
					*
					* @param {Object} lhs - LHS value
					* @param {Object} rhs - RHS value
					* @returns {boolean} - true if lhs is a member of rhs
					*/
					function evaluateIncludesExpression(lhs, rhs) {
						var result = false;
						if (typeof lhs === "undefined" || typeof rhs === "undefined") return false;
						if (!Array.isArray(rhs)) rhs = [rhs];
						for (var i = 0; i < rhs.length; i++) if (rhs[i] === lhs) {
							result = true;
							break;
						}
						return result;
					}
					/**
					* Evaluate boolean expression against input data
					* @param {Object} lhs - LHS value
					* @param {Function} evalrhs - function to evaluate RHS value
					* @param {Object} op - opcode
					* @returns {*} Result
					*/
					async function evaluateBooleanExpression(lhs, evalrhs, op) {
						var result;
						var lBool = boolize(lhs);
						switch (op) {
							case "and":
								result = lBool && boolize(await evalrhs());
								break;
							case "or": result = lBool || boolize(await evalrhs());
						}
						return result;
					}
					function boolize(value) {
						var booledValue = fn.boolean(value);
						return typeof booledValue === "undefined" ? false : booledValue;
					}
					/**
					* Evaluate string concatenation against input data
					* @param {Object} lhs - LHS value
					* @param {Object} rhs - RHS value
					* @returns {string|*} Concatenated string
					*/
					function evaluateStringConcat(lhs, rhs) {
						var result;
						var lstr = "";
						var rstr = "";
						if (typeof lhs !== "undefined") lstr = fn.string(lhs);
						if (typeof rhs !== "undefined") rstr = fn.string(rhs);
						result = lstr.concat(rstr);
						return result;
					}
					/**
					* Evaluate group expression against input data
					* @param {Object} expr - JSONata expression
					* @param {Object} input - Input data to evaluate against
					* @param {Object} environment - Environment
					* @returns {{}} Evaluated input data
					*/
					async function evaluateGroupExpression(expr, input, environment) {
						var result = Object.create(null);
						var groups = Object.create(null);
						var reduce = input && input.tupleStream ? true : false;
						var focus = {
							options: environment.base.options,
							createSequence: environment.base.createSequence
						};
						if (!Array.isArray(input)) options: environment.base.options, input = focus.createSequence(input);
						if (input.length === 0) input.push(void 0);
						for (var itemIndex = 0; itemIndex < input.length; itemIndex++) {
							var item = input[itemIndex];
							var env = reduce ? createFrameFromTuple(environment, item) : environment;
							for (var pairIndex = 0; pairIndex < expr.lhs.length; pairIndex++) {
								var pair = expr.lhs[pairIndex];
								var key = await evaluate(pair[0], reduce ? item["@"] : item, env);
								if (typeof key !== "string" && key !== void 0) throw {
									code: "T1003",
									stack: (/* @__PURE__ */ new Error()).stack,
									position: expr.position,
									value: key
								};
								if (key !== void 0) {
									if (key === "_jsonata_lambda" || key === "_jsonata_function") throw {
										code: "D1013",
										stack: (/* @__PURE__ */ new Error()).stack,
										position: expr.position,
										value: key
									};
									var entry = {
										data: item,
										exprIndex: pairIndex
									};
									if (Object.prototype.hasOwnProperty.call(groups, key)) {
										if (groups[key].exprIndex !== pairIndex) throw {
											code: "D1009",
											stack: (/* @__PURE__ */ new Error()).stack,
											position: expr.position,
											value: key
										};
										groups[key].data = fn.append.call(focus, groups[key].data, item);
									} else groups[key] = entry;
								}
							}
						}
						let generators = await Promise.all(Object.keys(groups).map(async (key, idx) => {
							let entry = groups[key];
							var context = entry.data;
							var env = environment;
							if (reduce) {
								var tuple = reduceTupleStream(entry.data, environment);
								context = tuple["@"];
								delete tuple["@"];
								env = createFrameFromTuple(environment, tuple);
							}
							environment.isParallelCall = idx > 0;
							return [key, await evaluate(expr.lhs[entry.exprIndex][1], context, env)];
						}));
						for (let generator of generators) {
							var [key, value] = await generator;
							if (typeof value !== "undefined") result[key] = value;
						}
						return result;
					}
					function reduceTupleStream(tupleStream, environment) {
						if (!Array.isArray(tupleStream)) return tupleStream;
						var result = Object.create(null);
						var focus = {
							options: environment.base.options,
							createSequence: environment.base.createSequence
						};
						Object.assign(result, tupleStream[0]);
						for (var ii = 1; ii < tupleStream.length; ii++) for (const prop of Object.keys(tupleStream[ii])) result[prop] = fn.append.call(focus, result[prop], tupleStream[ii][prop]);
						return result;
					}
					/**
					* Evaluate range expression against input data
					* @param {Object} lhs - LHS value
					* @param {Object} rhs - RHS value
					* @returns {Array} Resultant array
					*/
					function evaluateRangeExpression(lhs, rhs, environment) {
						var result;
						if (typeof lhs !== "undefined" && !Number.isInteger(lhs)) throw {
							code: "T2003",
							stack: (/* @__PURE__ */ new Error()).stack,
							value: lhs
						};
						if (typeof rhs !== "undefined" && !Number.isInteger(rhs)) throw {
							code: "T2004",
							stack: (/* @__PURE__ */ new Error()).stack,
							value: rhs
						};
						if (typeof lhs === "undefined" || typeof rhs === "undefined") return result;
						if (lhs > rhs) return result;
						var size = rhs - lhs + 1;
						if (size > 1e7) throw {
							code: "D2014",
							stack: (/* @__PURE__ */ new Error()).stack,
							value: size
						};
						if (environment.base.options && size > environment.base.options.sequence) throw {
							code: "D2015",
							stack: (/* @__PURE__ */ new Error()).stack,
							value: size
						};
						result = new Array(size);
						for (var item = lhs, index = 0; item <= rhs; item++, index++) result[index] = item;
						result.sequence = true;
						return result;
					}
					/**
					* Evaluate bind expression against input data
					* @param {Object} expr - JSONata expression
					* @param {Object} input - Input data to evaluate against
					* @param {Object} environment - Environment
					* @returns {*} Evaluated input data
					*/
					async function evaluateBindExpression(expr, input, environment) {
						var value = await evaluate(expr.rhs, input, environment);
						environment.bind(expr.lhs.value, value);
						return value;
					}
					/**
					* Evaluate condition against input data
					* @param {Object} expr - JSONata expression
					* @param {Object} input - Input data to evaluate against
					* @param {Object} environment - Environment
					* @returns {*} Evaluated input data
					*/
					async function evaluateCondition(expr, input, environment) {
						var result;
						var condition = await evaluate(expr.condition, input, environment);
						if (fn.boolean(condition)) result = await evaluate(expr.then, input, environment);
						else if (typeof expr.else !== "undefined") result = await evaluate(expr.else, input, environment);
						return result;
					}
					/**
					* Evaluate block against input data
					* @param {Object} expr - JSONata expression
					* @param {Object} input - Input data to evaluate against
					* @param {Object} environment - Environment
					* @returns {*} Evaluated input data
					*/
					async function evaluateBlock(expr, input, environment) {
						var result;
						var frame = createFrame(environment);
						for (var ii = 0; ii < expr.expressions.length; ii++) result = await evaluate(expr.expressions[ii], input, frame);
						return result;
					}
					/**
					* Prepare a regex
					* @param {Object} expr - expression containing regex
					* @returns {Function} Higher order function representing prepared regex
					*/
					function evaluateRegex(expr, input, environment) {
						var re = new environment.base.RegexEngine(expr.value);
						var closure = function(str, fromIndex) {
							var result;
							re.lastIndex = fromIndex || 0;
							var match = re.exec(str);
							if (match !== null) {
								result = {
									match: match[0],
									start: match.index,
									end: match.index + match[0].length,
									groups: []
								};
								if (match.length > 1) for (var i = 1; i < match.length; i++) result.groups.push(match[i]);
								result.next = function() {
									if (re.lastIndex >= str.length) return;
									else {
										var next = closure(str, re.lastIndex);
										if (next && next.match === "") throw {
											code: "D1004",
											stack: (/* @__PURE__ */ new Error()).stack,
											position: expr.position,
											value: expr.value.source
										};
										return next;
									}
								};
							}
							return result;
						};
						return closure;
					}
					/**
					* Evaluate variable against input data
					* @param {Object} expr - JSONata expression
					* @param {Object} input - Input data to evaluate against
					* @param {Object} environment - Environment
					* @returns {*} Evaluated input data
					*/
					function evaluateVariable(expr, input, environment) {
						var result;
						if (expr.value === "") result = input && input.outerWrapper ? input[0] : input;
						else result = environment.lookup(expr.value);
						return result;
					}
					/**
					* sort / order-by operator
					* @param {Object} expr - AST for operator
					* @param {Object} input - Input data to evaluate against
					* @param {Object} environment - Environment
					* @returns {*} Ordered sequence
					*/
					async function evaluateSortExpression(expr, input, environment) {
						var result;
						var lhs = input;
						var isTupleSort = input.tupleStream ? true : false;
						var comparator = async function(a, b) {
							var comp = 0;
							for (var index = 0; comp === 0 && index < expr.terms.length; index++) {
								var term = expr.terms[index];
								var context = a;
								var env = environment;
								if (isTupleSort) {
									context = a["@"];
									env = createFrameFromTuple(environment, a);
								}
								var aa = await evaluate(term.expression, context, env);
								context = b;
								env = environment;
								if (isTupleSort) {
									context = b["@"];
									env = createFrameFromTuple(environment, b);
								}
								var bb = await evaluate(term.expression, context, env);
								var atype = typeof aa;
								var btype = typeof bb;
								if (atype === "undefined") {
									comp = btype === "undefined" ? 0 : 1;
									continue;
								}
								if (btype === "undefined") {
									comp = -1;
									continue;
								}
								if (!(atype === "string" || atype === "number") || !(btype === "string" || btype === "number")) throw {
									code: "T2008",
									stack: (/* @__PURE__ */ new Error()).stack,
									position: expr.position,
									value: !(atype === "string" || atype === "number") ? aa : bb
								};
								if (atype !== btype) throw {
									code: "T2007",
									stack: (/* @__PURE__ */ new Error()).stack,
									position: expr.position,
									value: aa,
									value2: bb
								};
								if (aa === bb) continue;
								else if (aa < bb) comp = -1;
								else comp = 1;
								if (term.descending === true) comp = -comp;
							}
							return comp === 1;
						};
						var focus = {
							environment,
							input
						};
						result = await fn.sort.apply(focus, [lhs, comparator]);
						return result;
					}
					/**
					* create a transformer function
					* @param {Object} expr - AST for operator
					* @param {Object} input - Input data to evaluate against
					* @param {Object} environment - Environment
					* @returns {*} tranformer function
					*/
					function evaluateTransformExpression(expr, input, environment) {
						var transformer = async function(obj) {
							if (typeof obj === "undefined") return;
							var cloneFunction = environment.lookup("clone");
							if (!isFunction(cloneFunction)) throw {
								code: "T2013",
								stack: (/* @__PURE__ */ new Error()).stack,
								position: expr.position
							};
							var result = await apply(cloneFunction, [obj], null, environment);
							var matches = await evaluate(expr.pattern, result, environment);
							if (typeof matches !== "undefined") {
								if (!Array.isArray(matches)) matches = [matches];
								for (var ii = 0; ii < matches.length; ii++) {
									var match = matches[ii];
									var update = await evaluate(expr.update, match, environment);
									var updateType = typeof update;
									if (updateType !== "undefined") {
										if (updateType !== "object" || update === null || Array.isArray(update)) throw {
											code: "T2011",
											stack: (/* @__PURE__ */ new Error()).stack,
											position: expr.update.position,
											value: update
										};
										for (const prop of Object.keys(update)) match[prop] = update[prop];
									}
									if (typeof expr.delete !== "undefined") {
										var deletions = await evaluate(expr.delete, match, environment);
										if (typeof deletions !== "undefined") {
											var val = deletions;
											if (!Array.isArray(deletions)) deletions = [deletions];
											if (!isArrayOfStrings(deletions)) throw {
												code: "T2012",
												stack: (/* @__PURE__ */ new Error()).stack,
												position: expr.delete.position,
												value: val
											};
											for (var jj = 0; jj < deletions.length; jj++) if (typeof match === "object" && match !== null) delete match[deletions[jj]];
										}
									}
								}
							}
							return result;
						};
						return defineFunction(transformer, "<(oa):o>");
					}
					var chainAST = parser("function($f, $g) { function($x){ $g($f($x)) } }");
					/**
					* Apply the function on the RHS using the sequence on the LHS as the first argument
					* @param {Object} expr - JSONata expression
					* @param {Object} input - Input data to evaluate against
					* @param {Object} environment - Environment
					* @returns {*} Evaluated input data
					*/
					async function evaluateApplyExpression(expr, input, environment) {
						var result;
						var lhs = await evaluate(expr.lhs, input, environment);
						if (expr.rhs.type === "function") result = await evaluateFunction(expr.rhs, input, environment, { context: lhs });
						else {
							var func = await evaluate(expr.rhs, input, environment);
							if (!isFunction(func)) throw {
								code: "T2006",
								stack: (/* @__PURE__ */ new Error()).stack,
								position: expr.position,
								value: func
							};
							if (isFunction(lhs)) result = await apply(await evaluate(chainAST, null, environment), [lhs, func], null, environment);
							else result = await apply(func, [lhs], null, environment);
						}
						return result;
					}
					/**
					* Evaluate function against input data
					* @param {Object} expr - JSONata expression
					* @param {Object} input - Input data to evaluate against
					* @param {Object} environment - Environment
					* @returns {*} Evaluated input data
					*/
					async function evaluateFunction(expr, input, environment, applyto) {
						var result;
						var proc = await evaluate(expr.procedure, input, environment);
						if (typeof proc === "undefined" && expr.procedure.type === "path" && environment.lookup(expr.procedure.steps[0].value)) throw {
							code: "T1005",
							stack: (/* @__PURE__ */ new Error()).stack,
							position: expr.position,
							token: expr.procedure.steps[0].value
						};
						var evaluatedArgs = [];
						if (typeof applyto !== "undefined") evaluatedArgs.push(applyto.context);
						for (var jj = 0; jj < expr.arguments.length; jj++) {
							const arg = await evaluate(expr.arguments[jj], input, environment);
							if (isFunction(arg)) {
								const closure = async function(...params) {
									return await apply(arg, params, null, environment);
								};
								closure.arity = getFunctionArity(arg);
								evaluatedArgs.push(closure);
							} else evaluatedArgs.push(arg);
						}
						var procName = expr.procedure.type === "path" ? expr.procedure.steps[0].value : expr.procedure.value;
						try {
							if (typeof proc === "object") {
								proc.token = procName;
								proc.position = expr.position;
							}
							result = await apply(proc, evaluatedArgs, input, environment);
						} catch (err) {
							if (!err.position) err.position = expr.position;
							if (!err.token) err.token = procName;
							throw err;
						}
						return result;
					}
					/**
					* Apply procedure or function
					* @param {Object} proc - Procedure
					* @param {Array} args - Arguments
					* @param {Object} input - input
					* @param {Object} environment - environment
					* @returns {*} Result of procedure
					*/
					async function apply(proc, args, input, environment) {
						var result = await applyInner(proc, args, input, environment);
						while (isLambda(result) && result.thunk === true) {
							var next = await evaluate(result.body.procedure, result.input, result.environment);
							if (result.body.procedure.type === "variable") next.token = result.body.procedure.value;
							next.position = result.body.procedure.position;
							var evaluatedArgs = [];
							for (var ii = 0; ii < result.body.arguments.length; ii++) evaluatedArgs.push(await evaluate(result.body.arguments[ii], result.input, result.environment));
							result = await applyInner(next, evaluatedArgs, input, environment);
						}
						return result;
					}
					/**
					* Apply procedure or function
					* @param {Object} proc - Procedure
					* @param {Array} args - Arguments
					* @param {Object} input - input
					* @param {Object} environment - environment
					* @returns {*} Result of procedure
					*/
					async function applyInner(proc, args, input, environment) {
						var result;
						try {
							var validatedArgs = args;
							if (proc) validatedArgs = validateArguments(proc.signature, args, input);
							if (isLambda(proc)) result = await applyProcedure(proc, validatedArgs);
							else if (proc && proc._jsonata_function === true) {
								var focus = {
									environment,
									input,
									options: environment.base.options,
									createSequence: environment.base.createSequence
								};
								result = proc.implementation.apply(focus, validatedArgs);
								if (isIterable(result)) result = result.next().value;
								if (isPromise(result)) result = await result;
							} else if (typeof proc === "function") {
								result = proc.apply(input, validatedArgs);
								if (isPromise(result)) result = await result;
							} else throw {
								code: "T1006",
								stack: (/* @__PURE__ */ new Error()).stack
							};
						} catch (err) {
							if (proc) {
								if (typeof err.token == "undefined" && typeof proc.token !== "undefined") err.token = proc.token;
								err.position = proc.position || err.position;
							}
							throw err;
						}
						return result;
					}
					/**
					* Evaluate lambda against input data
					* @param {Object} expr - JSONata expression
					* @param {Object} input - Input data to evaluate against
					* @param {Object} environment - Environment
					* @returns {{lambda: boolean, input: *, environment: *, arguments: *, body: *}} Evaluated input data
					*/
					function evaluateLambda(expr, input, environment) {
						var procedure = {
							_jsonata_lambda: true,
							input,
							environment,
							arguments: expr.arguments,
							signature: expr.signature,
							body: expr.body
						};
						if (expr.thunk === true) procedure.thunk = true;
						procedure.apply = async function(self, args) {
							return await apply(procedure, args, input, !!self ? self.environment : environment);
						};
						return procedure;
					}
					/**
					* Evaluate partial application
					* @param {Object} expr - JSONata expression
					* @param {Object} input - Input data to evaluate against
					* @param {Object} environment - Environment
					* @returns {*} Evaluated input data
					*/
					async function evaluatePartialApplication(expr, input, environment) {
						var result;
						var evaluatedArgs = [];
						for (var ii = 0; ii < expr.arguments.length; ii++) {
							var arg = expr.arguments[ii];
							if (arg.type === "operator" && arg.value === "?") evaluatedArgs.push(arg);
							else evaluatedArgs.push(await evaluate(arg, input, environment));
						}
						var proc = await evaluate(expr.procedure, input, environment);
						if (typeof proc === "undefined" && expr.procedure.type === "path" && environment.lookup(expr.procedure.steps[0].value)) throw {
							code: "T1007",
							stack: (/* @__PURE__ */ new Error()).stack,
							position: expr.position,
							token: expr.procedure.steps[0].value
						};
						if (isLambda(proc)) result = partialApplyProcedure(proc, evaluatedArgs, environment);
						else if (proc && proc._jsonata_function === true) result = partialApplyNativeFunction(proc.implementation, evaluatedArgs, environment);
						else if (typeof proc === "function") result = partialApplyNativeFunction(proc, evaluatedArgs, environment);
						else throw {
							code: "T1008",
							stack: (/* @__PURE__ */ new Error()).stack,
							position: expr.position,
							token: expr.procedure.type === "path" ? expr.procedure.steps[0].value : expr.procedure.value
						};
						return result;
					}
					/**
					* Validate the arguments against the signature validator (if it exists)
					* @param {Function} signature - validator function
					* @param {Array} args - function arguments
					* @param {*} context - context value
					* @returns {Array} - validated arguments
					*/
					function validateArguments(signature, args, context) {
						if (typeof signature === "undefined") return args;
						return signature.validate(args, context);
					}
					/**
					* Apply procedure
					* @param {Object} proc - Procedure
					* @param {Array} args - Arguments
					* @returns {*} Result of procedure
					*/
					async function applyProcedure(proc, args) {
						var result;
						var env = createFrame(proc.environment);
						Array.prototype.forEach.call(proc.arguments, function(param, index) {
							env.bind(param.value, args[index]);
						});
						if (typeof proc.body === "function") result = await applyNativeFunction(proc.body, env);
						else result = await evaluate(proc.body, proc.input, env);
						return result;
					}
					/**
					* Partially apply procedure
					* @param {Object} proc - Procedure
					* @param {Array} args - Arguments
					* @returns {{lambda: boolean, input: *, environment: {bind, lookup}, arguments: Array, body: *}} Result of partially applied procedure
					*/
					function partialApplyProcedure(proc, args, environment) {
						var env = createFrame(proc.environment || environment);
						var unboundArgs = [];
						Array.prototype.forEach.call(proc.arguments, function(param, index) {
							var arg = args[index];
							if (arg && arg.type === "operator" && arg.value === "?") unboundArgs.push(param);
							else env.bind(param.value, arg);
						});
						return {
							_jsonata_lambda: true,
							input: proc.input,
							environment: env,
							arguments: unboundArgs,
							body: proc.body
						};
					}
					/**
					* Partially apply native function
					* @param {Function} native - Native function
					* @param {Array} args - Arguments
					* @returns {{lambda: boolean, input: *, environment: {bind, lookup}, arguments: Array, body: *}} Result of partially applying native function
					*/
					function partialApplyNativeFunction(native, args, environment) {
						var sigArgs = getNativeFunctionArguments(native);
						sigArgs = sigArgs.map(function(sigArg) {
							return "$" + sigArg.trim();
						});
						var bodyAST = parser("function(" + sigArgs.join(", ") + "){ _ }");
						bodyAST.body = native;
						return partialApplyProcedure(bodyAST, args, environment);
					}
					/**
					* Apply native function
					* @param {Object} proc - Procedure
					* @param {Object} env - Environment
					* @returns {*} Result of applying native function
					*/
					async function applyNativeFunction(proc, env) {
						var args = getNativeFunctionArguments(proc).map(function(sigArg) {
							return env.lookup(sigArg.trim());
						});
						var focus = {
							environment: env,
							createSequence: env.base.createSequence
						};
						var result = proc.apply(focus, args);
						if (isPromise(result)) result = await result;
						return result;
					}
					/**
					* Get native function arguments
					* @param {Function} func - Function
					* @returns {*|Array} Native function arguments
					*/
					function getNativeFunctionArguments(func) {
						var signature = func.toString();
						return /\(([^)]*)\)/.exec(signature)[1].split(",");
					}
					/**
					* Creates a function definition
					* @param {Function} func - function implementation in Javascript
					* @param {string} signature - JSONata function signature definition
					* @returns {{implementation: *, signature: *}} function definition
					*/
					function defineFunction(func, signature) {
						var definition = {
							_jsonata_function: true,
							implementation: func
						};
						if (typeof signature !== "undefined") definition.signature = parseSignature(signature);
						return definition;
					}
					/**
					* parses and evaluates the supplied expression
					* @param {string} expr - expression to evaluate
					* @returns {*} - result of evaluating the expression
					*/
					async function functionEval(expr, focus) {
						if (typeof expr === "undefined") return;
						var input = this.input;
						if (typeof focus !== "undefined") {
							input = focus;
							if (Array.isArray(input) && !isSequence(input)) {
								input = this.createSequence(input);
								input.outerWrapper = true;
							}
						}
						try {
							var ast = parser(expr, false);
						} catch (err) {
							populateMessage(err);
							throw {
								stack: (/* @__PURE__ */ new Error()).stack,
								code: "D3120",
								value: err.message,
								error: err
							};
						}
						try {
							var result = await evaluate(ast, input, this.environment);
						} catch (err) {
							populateMessage(err);
							throw {
								stack: (/* @__PURE__ */ new Error()).stack,
								code: "D3121",
								value: err.message,
								error: err
							};
						}
						return result;
					}
					/**
					* Clones an object
					* @param {Object} arg - object to clone (deep copy)
					* @returns {*} - the cloned object
					*/
					function functionClone(arg) {
						if (typeof arg === "undefined") return;
						return JSON.parse(fn.string(arg));
					}
					/**
					* Create frame
					* @param {Object} enclosingEnvironment - Enclosing environment
					* @returns {{bind: bind, lookup: lookup}} Created frame
					*/
					function createFrame(enclosingEnvironment) {
						var bindings = Object.create(null);
						const newFrame = {
							bind: function(name, value) {
								bindings[name] = value;
							},
							lookup: function(name) {
								var value;
								if (Object.prototype.hasOwnProperty.call(bindings, name)) value = bindings[name];
								else if (enclosingEnvironment) value = enclosingEnvironment.lookup(name);
								return value;
							},
							timestamp: enclosingEnvironment ? enclosingEnvironment.timestamp : null,
							async: enclosingEnvironment ? enclosingEnvironment.async : false,
							isParallelCall: enclosingEnvironment ? enclosingEnvironment.isParallelCall : false,
							global: enclosingEnvironment ? enclosingEnvironment.global : { ancestry: [null] }
						};
						if (enclosingEnvironment) {
							var framePushCallback = enclosingEnvironment.lookup(Symbol.for("jsonata.__createFrame_push"));
							if (framePushCallback) framePushCallback(enclosingEnvironment, newFrame);
							newFrame.base = enclosingEnvironment.base;
						}
						return newFrame;
					}
					staticFrame.bind("sum", defineFunction(fn.sum, "<a<n>:n>"));
					staticFrame.bind("count", defineFunction(fn.count, "<a:n>"));
					staticFrame.bind("max", defineFunction(fn.max, "<a<n>:n>"));
					staticFrame.bind("min", defineFunction(fn.min, "<a<n>:n>"));
					staticFrame.bind("average", defineFunction(fn.average, "<a<n>:n>"));
					staticFrame.bind("string", defineFunction(fn.string, "<x-b?:s>"));
					staticFrame.bind("substring", defineFunction(fn.substring, "<s-nn?:s>"));
					staticFrame.bind("substringBefore", defineFunction(fn.substringBefore, "<s-s:s>"));
					staticFrame.bind("substringAfter", defineFunction(fn.substringAfter, "<s-s:s>"));
					staticFrame.bind("lowercase", defineFunction(fn.lowercase, "<s-:s>"));
					staticFrame.bind("uppercase", defineFunction(fn.uppercase, "<s-:s>"));
					staticFrame.bind("length", defineFunction(fn.length, "<s-:n>"));
					staticFrame.bind("trim", defineFunction(fn.trim, "<s-:s>"));
					staticFrame.bind("pad", defineFunction(fn.pad, "<s-ns?:s>"));
					staticFrame.bind("match", defineFunction(fn.match, "<s-f<s:o>n?:a<o>>"));
					staticFrame.bind("contains", defineFunction(fn.contains, "<s-(sf):b>"));
					staticFrame.bind("replace", defineFunction(fn.replace, "<s-(sf)(sf)n?:s>"));
					staticFrame.bind("split", defineFunction(fn.split, "<s-(sf)n?:a<s>>"));
					staticFrame.bind("join", defineFunction(fn.join, "<a<s>s?:s>"));
					staticFrame.bind("formatNumber", defineFunction(fn.formatNumber, "<n-so?:s>"));
					staticFrame.bind("formatBase", defineFunction(fn.formatBase, "<n-n?:s>"));
					staticFrame.bind("formatInteger", defineFunction(datetime.formatInteger, "<n-s:s>"));
					staticFrame.bind("parseInteger", defineFunction(datetime.parseInteger, "<s-s:n>"));
					staticFrame.bind("number", defineFunction(fn.number, "<(nsb)-:n>"));
					staticFrame.bind("floor", defineFunction(fn.floor, "<n-:n>"));
					staticFrame.bind("ceil", defineFunction(fn.ceil, "<n-:n>"));
					staticFrame.bind("round", defineFunction(fn.round, "<n-n?:n>"));
					staticFrame.bind("abs", defineFunction(fn.abs, "<n-:n>"));
					staticFrame.bind("sqrt", defineFunction(fn.sqrt, "<n-:n>"));
					staticFrame.bind("power", defineFunction(fn.power, "<n-n:n>"));
					staticFrame.bind("random", defineFunction(fn.random, "<:n>"));
					staticFrame.bind("boolean", defineFunction(fn.boolean, "<x-:b>"));
					staticFrame.bind("not", defineFunction(fn.not, "<x-:b>"));
					staticFrame.bind("map", defineFunction(fn.map, "<af>"));
					staticFrame.bind("zip", defineFunction(fn.zip, "<a+>"));
					staticFrame.bind("filter", defineFunction(fn.filter, "<af>"));
					staticFrame.bind("single", defineFunction(fn.single, "<af?>"));
					staticFrame.bind("reduce", defineFunction(fn.foldLeft, "<afj?:j>"));
					staticFrame.bind("sift", defineFunction(fn.sift, "<o-f?:o>"));
					staticFrame.bind("keys", defineFunction(fn.keys, "<x-:a<s>>"));
					staticFrame.bind("lookup", defineFunction(fn.lookup, "<x-s:x>"));
					staticFrame.bind("append", defineFunction(fn.append, "<xx:a>"));
					staticFrame.bind("exists", defineFunction(fn.exists, "<x:b>"));
					staticFrame.bind("spread", defineFunction(fn.spread, "<x-:a<o>>"));
					staticFrame.bind("merge", defineFunction(fn.merge, "<a<o>:o>"));
					staticFrame.bind("reverse", defineFunction(fn.reverse, "<a:a>"));
					staticFrame.bind("each", defineFunction(fn.each, "<o-f:a>"));
					staticFrame.bind("error", defineFunction(fn.error, "<s?:x>"));
					staticFrame.bind("assert", defineFunction(fn.assert, "<bs?:x>"));
					staticFrame.bind("type", defineFunction(fn.type, "<x:s>"));
					staticFrame.bind("sort", defineFunction(fn.sort, "<af?:a>"));
					staticFrame.bind("shuffle", defineFunction(fn.shuffle, "<a:a>"));
					staticFrame.bind("distinct", defineFunction(fn.distinct, "<x:x>"));
					staticFrame.bind("base64encode", defineFunction(fn.base64encode, "<s-:s>"));
					staticFrame.bind("base64decode", defineFunction(fn.base64decode, "<s-:s>"));
					staticFrame.bind("encodeUrlComponent", defineFunction(fn.encodeUrlComponent, "<s-:s>"));
					staticFrame.bind("encodeUrl", defineFunction(fn.encodeUrl, "<s-:s>"));
					staticFrame.bind("decodeUrlComponent", defineFunction(fn.decodeUrlComponent, "<s-:s>"));
					staticFrame.bind("decodeUrl", defineFunction(fn.decodeUrl, "<s-:s>"));
					staticFrame.bind("eval", defineFunction(functionEval, "<sx?:x>"));
					staticFrame.bind("toMillis", defineFunction(datetime.toMillis, "<s-s?:n>"));
					staticFrame.bind("fromMillis", defineFunction(datetime.fromMillis, "<n-s?s?:s>"));
					staticFrame.bind("clone", defineFunction(functionClone, "<(oa)-:o>"));
					/**
					* Error codes
					*
					* Sxxxx    - Static errors (compile time)
					* Txxxx    - Type errors
					* Dxxxx    - Dynamic errors (evaluate time)
					*  01xx    - tokenizer
					*  02xx    - parser
					*  03xx    - regex parser
					*  04xx    - function signature parser/evaluator
					*  10xx    - evaluator
					*  20xx    - operators
					*  3xxx    - functions (blocks of 10 for each function)
					*/
					var errorCodes = {
						"S0101": "String literal must be terminated by a matching quote",
						"S0102": "Number out of range: {{token}}",
						"S0103": "Unsupported escape sequence: \\{{token}}",
						"S0104": "The escape sequence \\u must be followed by 4 hex digits",
						"S0105": "Quoted property name must be terminated with a backquote (`)",
						"S0106": "Comment has no closing tag",
						"S0201": "Syntax error: {{token}}",
						"S0202": "Expected {{value}}, got {{token}}",
						"S0203": "Expected {{value}} before end of expression",
						"S0204": "Unknown operator: {{token}}",
						"S0205": "Unexpected token: {{token}}",
						"S0206": "Unknown expression type: {{token}}",
						"S0207": "Unexpected end of expression",
						"S0208": "Parameter {{value}} of function definition must be a variable name (start with $)",
						"S0209": "A predicate cannot follow a grouping expression in a step",
						"S0210": "Each step can only have one grouping expression",
						"S0211": "The symbol {{token}} cannot be used as a unary operator",
						"S0212": "The left side of := must be a variable name (start with $)",
						"S0213": "The literal value {{value}} cannot be used as a step within a path expression",
						"S0214": "The right side of {{token}} must be a variable name (start with $)",
						"S0215": "A context variable binding must precede any predicates on a step",
						"S0216": "A context variable binding must precede the 'order-by' clause on a step",
						"S0217": "The object representing the 'parent' cannot be derived from this expression",
						"S0301": "Empty regular expressions are not allowed",
						"S0302": "No terminating / in regular expression",
						"S0402": "Choice groups containing parameterized types are not supported",
						"S0401": "Type parameters can only be applied to functions and arrays",
						"S0500": "Attempted to evaluate an expression containing syntax error(s)",
						"T0410": "Argument {{index}} of function {{token}} does not match function signature",
						"T0411": "Context value is not a compatible type with argument {{index}} of function {{token}}",
						"T0412": "Argument {{index}} of function {{token}} must be an array of {{type}}",
						"D1001": "Number out of range: {{value}}",
						"D1002": "Cannot negate a non-numeric value: {{value}}",
						"T1003": "Key in object structure must evaluate to a string; got: {{value}}",
						"D1004": "Regular expression matches zero length string",
						"T1005": "Attempted to invoke a non-function. Did you mean ${{{token}}}?",
						"T1006": "Attempted to invoke a non-function",
						"T1007": "Attempted to partially apply a non-function. Did you mean ${{{token}}}?",
						"T1008": "Attempted to partially apply a non-function",
						"D1009": "Multiple key definitions evaluate to same key: {{value}}",
						"T1010": "The matcher function argument passed to function {{token}} does not return the correct object structure",
						"D1011": "Stack overflow. Check for non-terminating recursive function.  Consider rewriting as tail-recursive",
						"D1012": "Evaluation timeout after {{value}} milliseconds. Check for infinite loop",
						"D1013": "Object property names starting with _jsonata_ are reserved for internal use: {{value}}",
						"T2001": "The left side of the {{token}} operator must evaluate to a number",
						"T2002": "The right side of the {{token}} operator must evaluate to a number",
						"T2003": "The left side of the range operator (..) must evaluate to an integer",
						"T2004": "The right side of the range operator (..) must evaluate to an integer",
						"D2005": "The left side of := must be a variable name (start with $)",
						"T2006": "The right side of the function application operator ~> must be a function",
						"T2007": "Type mismatch when comparing values {{value}} and {{value2}} in order-by clause",
						"T2008": "The expressions within an order-by clause must evaluate to numeric or string values",
						"T2009": "The values {{value}} and {{value2}} either side of operator {{token}} must be of the same data type",
						"T2010": "The expressions either side of operator {{token}} must evaluate to numeric or string values",
						"T2011": "The insert/update clause of the transform expression must evaluate to an object: {{value}}",
						"T2012": "The delete clause of the transform expression must evaluate to a string or array of strings: {{value}}",
						"T2013": "The transform expression clones the input object using the $clone() function.  This has been overridden in the current scope by a non-function.",
						"D2014": "The size of the sequence allocated by the range operator (..) must not exceed 1e7.  Attempted to allocate {{value}}.",
						"D2015": "The maximum sequence length of {{value}} was exceeded.",
						"D3001": "Attempting to invoke string function on Infinity or NaN",
						"D3010": "Second argument of replace function cannot be an empty string",
						"D3011": "Fourth argument of replace function must evaluate to a positive number",
						"D3012": "Attempted to replace a matched string with a non-string value",
						"D3020": "Third argument of split function must evaluate to a positive number",
						"D3030": "Unable to cast value to a number: {{value}}",
						"D3040": "Third argument of match function must evaluate to a positive number",
						"D3050": "The second argument of reduce function must be a function with at least two arguments",
						"D3060": "The sqrt function cannot be applied to a negative number: {{value}}",
						"D3061": "The power function has resulted in a value that cannot be represented as a JSON number: base={{value}}, exponent={{exp}}",
						"D3070": "The single argument form of the sort function can only be applied to an array of strings or an array of numbers.  Use the second argument to specify a comparison function",
						"D3080": "The picture string must only contain a maximum of two sub-pictures",
						"D3081": "The sub-picture must not contain more than one instance of the 'decimal-separator' character",
						"D3082": "The sub-picture must not contain more than one instance of the 'percent' character",
						"D3083": "The sub-picture must not contain more than one instance of the 'per-mille' character",
						"D3084": "The sub-picture must not contain both a 'percent' and a 'per-mille' character",
						"D3085": "The mantissa part of a sub-picture must contain at least one character that is either an 'optional digit character' or a member of the 'decimal digit family'",
						"D3086": "The sub-picture must not contain a passive character that is preceded by an active character and that is followed by another active character",
						"D3087": "The sub-picture must not contain a 'grouping-separator' character that appears adjacent to a 'decimal-separator' character",
						"D3088": "The sub-picture must not contain a 'grouping-separator' at the end of the integer part",
						"D3089": "The sub-picture must not contain two adjacent instances of the 'grouping-separator' character",
						"D3090": "The integer part of the sub-picture must not contain a member of the 'decimal digit family' that is followed by an instance of the 'optional digit character'",
						"D3091": "The fractional part of the sub-picture must not contain an instance of the 'optional digit character' that is followed by a member of the 'decimal digit family'",
						"D3092": "A sub-picture that contains a 'percent' or 'per-mille' character must not contain a character treated as an 'exponent-separator'",
						"D3093": "The exponent part of the sub-picture must comprise only of one or more characters that are members of the 'decimal digit family'",
						"D3100": "The radix of the formatBase function must be between 2 and 36.  It was given {{value}}",
						"D3110": "The argument of the toMillis function must be an ISO 8601 formatted timestamp. Given {{value}}",
						"D3120": "Syntax error in expression passed to function eval: {{value}}",
						"D3121": "Dynamic error evaluating the expression passed to function eval: {{value}}",
						"D3130": "Formatting or parsing an integer as a sequence starting with {{value}} is not supported by this implementation",
						"D3131": "In a decimal digit pattern, all digits must be from the same decimal group",
						"D3132": "Unknown component specifier {{value}} in date/time picture string",
						"D3133": "The 'name' modifier can only be applied to months and days in the date/time picture string, not {{value}}",
						"D3134": "The timezone integer format specifier cannot have more than four digits",
						"D3135": "No matching closing bracket ']' in date/time picture string",
						"D3136": "The date/time picture string is missing specifiers required to parse the timestamp",
						"D3137": "{{{message}}}",
						"D3138": "The $single() function expected exactly 1 matching result.  Instead it matched more.",
						"D3139": "The $single() function expected exactly 1 matching result.  Instead it matched 0.",
						"D3140": "Malformed URL passed to ${{{functionName}}}(): {{value}}",
						"D3141": "{{{message}}}"
					};
					/**
					* lookup a message template from the catalog and substitute the inserts.
					* Populates `err.message` with the substituted message. Leaves `err.message`
					* untouched if code lookup fails.
					* @param {string} err - error code to lookup
					* @returns {undefined} - `err` is modified in place
					*/
					function populateMessage(err) {
						var template = errorCodes[err.code];
						if (typeof template !== "undefined") {
							var message = template.replace(/\{\{\{([^}]+)}}}/g, function() {
								return err[arguments[1]];
							});
							message = message.replace(/\{\{([^}]+)}}/g, function() {
								return JSON.stringify(err[arguments[1]]);
							});
							err.message = message;
						}
					}
					/**
					* JSONata
					* @param {Object} expr - JSONata expression
					* @param {Object} options
					* @param {boolean} options.recover: attempt to recover on parse error
					* @param {Function} options.RegexEngine: RegEx class constructor to use
					* @param {Integer} options.timeout: evaluation timeout
					* @param {Integer} options.stack: max stack depth
					* @param {Integer} options.sequence: max sequence length
					* @returns {{evaluate: evaluate, assign: assign}} Evaluated expression
					*/
					function jsonata(expr, options) {
						var ast;
						var errors;
						try {
							ast = parser(expr, options && options.recover);
							errors = ast.errors;
							delete ast.errors;
						} catch (err) {
							populateMessage(err);
							throw err;
						}
						var environment = createFrame(staticFrame);
						var timestamp = /* @__PURE__ */ new Date();
						environment.bind("now", defineFunction(function(picture, timezone) {
							return datetime.fromMillis(timestamp.getTime(), picture, timezone);
						}, "<s?s?:s>"));
						environment.bind("millis", defineFunction(function() {
							return timestamp.getTime();
						}, "<:n>"));
						return {
							evaluate: async function(input, bindings, callback) {
								if (typeof errors !== "undefined") {
									var err = {
										code: "S0500",
										position: 0
									};
									populateMessage(err);
									throw err;
								}
								if (typeof bindings !== "undefined") {
									var exec_env = createFrame(environment);
									for (const v of Object.keys(bindings)) exec_env.bind(v, bindings[v]);
								} else exec_env = environment;
								exec_env.bind("$", input);
								timestamp = /* @__PURE__ */ new Date();
								exec_env.timestamp = timestamp;
								exec_env.options = options;
								exec_env.createSequence = function() {
									var sequence = [];
									if (options && options.sequence) sequence.push = function(...items) {
										if (sequence.length + items.length > options.sequence) throw {
											code: "D2015",
											stack: (/* @__PURE__ */ new Error()).stack,
											value: options.sequence
										};
										return Array.prototype.push.apply(sequence, items);
									};
									sequence.sequence = true;
									if (arguments.length === 1) sequence.push(arguments[0]);
									return sequence;
								};
								if (Array.isArray(input) && !isSequence(input)) {
									input = exec_env.createSequence(input);
									input.outerWrapper = true;
								}
								if (options && (options.timeout || options.stack)) {
									const time = Date.now();
									exec_env.guardrails = function() {
										if (options.stack > 0 && exec_env.depth > options.stack) throw {
											code: "D1011",
											value: options.stack,
											stack: (/* @__PURE__ */ new Error()).stack
										};
										if (options.timeout > 0 && Date.now() - time > options.timeout) throw {
											code: "D1012",
											value: options.timeout,
											stack: (/* @__PURE__ */ new Error()).stack
										};
									};
								} else exec_env.guardrails = function() {};
								exec_env.base = exec_env;
								exec_env.depth = 0;
								if (options && options.RegexEngine) exec_env.RegexEngine = options.RegexEngine;
								else exec_env.RegexEngine = RegExp;
								var it;
								try {
									it = await evaluate(ast, input, exec_env);
									if (typeof callback === "function") callback(null, it);
									return it;
								} catch (err) {
									populateMessage(err);
									throw err;
								}
							},
							assign: function(name, value) {
								environment.bind(name, value);
							},
							registerFunction: function(name, implementation, signature) {
								var func = defineFunction(implementation, signature);
								environment.bind(name, func);
							},
							ast: function() {
								return ast;
							},
							errors: function() {
								return errors;
							}
						};
					}
					jsonata.parser = parser;
					return jsonata;
				})();
			}, {
				"./datetime": 1,
				"./functions": 2,
				"./parser": 4,
				"./signature": 5,
				"./utils": 6
			}],
			4: [function(require, module, exports) {
				/**
				* © Copyright IBM Corp. 2016, 2018 All Rights Reserved
				*   Project name: JSONata
				*   This project is licensed under the MIT License, see LICENSE
				*/
				var parseSignature = require("./signature");
				module.exports = (() => {
					"use strict";
					var operators = {
						".": 75,
						"[": 80,
						"]": 0,
						"{": 70,
						"}": 0,
						"(": 80,
						")": 0,
						",": 0,
						"@": 80,
						"#": 80,
						";": 80,
						":": 80,
						"?": 20,
						"+": 50,
						"-": 50,
						"*": 60,
						"/": 60,
						"%": 60,
						"|": 20,
						"=": 40,
						"<": 40,
						">": 40,
						"^": 40,
						"**": 60,
						"..": 20,
						":=": 10,
						"!=": 40,
						"<=": 40,
						">=": 40,
						"~>": 40,
						"?:": 40,
						"??": 40,
						"and": 30,
						"or": 25,
						"in": 40,
						"&": 50,
						"!": 0,
						"~": 0
					};
					var escapes = {
						"\"": "\"",
						"\\": "\\",
						"/": "/",
						"b": "\b",
						"f": "\f",
						"n": "\n",
						"r": "\r",
						"t": "	"
					};
					var tokenizer = function(path) {
						var position = 0;
						var length = path.length;
						var create = function(type, value) {
							return {
								type,
								value,
								position
							};
						};
						var scanRegex = function() {
							var start = position;
							var depth = 0;
							var pattern;
							var flags;
							var isClosingSlash = function(position) {
								if (path.charAt(position) === "/" && depth === 0) {
									var backslashCount = 0;
									while (path.charAt(position - (backslashCount + 1)) === "\\") backslashCount++;
									if (backslashCount % 2 === 0) return true;
								}
								return false;
							};
							while (position < length) {
								var currentChar = path.charAt(position);
								if (isClosingSlash(position)) {
									pattern = path.substring(start, position);
									if (pattern === "") throw {
										code: "S0301",
										stack: (/* @__PURE__ */ new Error()).stack,
										position
									};
									position++;
									currentChar = path.charAt(position);
									start = position;
									while (currentChar === "i" || currentChar === "m") {
										position++;
										currentChar = path.charAt(position);
									}
									flags = path.substring(start, position) + "g";
									return new RegExp(pattern, flags);
								}
								if ((currentChar === "(" || currentChar === "[" || currentChar === "{") && path.charAt(position - 1) !== "\\") depth++;
								if ((currentChar === ")" || currentChar === "]" || currentChar === "}") && path.charAt(position - 1) !== "\\") depth--;
								position++;
							}
							throw {
								code: "S0302",
								stack: (/* @__PURE__ */ new Error()).stack,
								position
							};
						};
						var next = function(prefix) {
							if (position >= length) return null;
							var currentChar = path.charAt(position);
							while (position < length && " 	\n\r\v".indexOf(currentChar) > -1) {
								position++;
								currentChar = path.charAt(position);
							}
							if (currentChar === "/" && path.charAt(position + 1) === "*") {
								var commentStart = position;
								position += 2;
								currentChar = path.charAt(position);
								while (!(currentChar === "*" && path.charAt(position + 1) === "/")) {
									currentChar = path.charAt(++position);
									if (position >= length) throw {
										code: "S0106",
										stack: (/* @__PURE__ */ new Error()).stack,
										position: commentStart
									};
								}
								position += 2;
								currentChar = path.charAt(position);
								return next(prefix);
							}
							if (prefix !== true && currentChar === "/") {
								position++;
								return create("regex", scanRegex());
							}
							if (currentChar === "." && path.charAt(position + 1) === ".") {
								position += 2;
								return create("operator", "..");
							}
							if (currentChar === ":" && path.charAt(position + 1) === "=") {
								position += 2;
								return create("operator", ":=");
							}
							if (currentChar === "!" && path.charAt(position + 1) === "=") {
								position += 2;
								return create("operator", "!=");
							}
							if (currentChar === ">" && path.charAt(position + 1) === "=") {
								position += 2;
								return create("operator", ">=");
							}
							if (currentChar === "<" && path.charAt(position + 1) === "=") {
								position += 2;
								return create("operator", "<=");
							}
							if (currentChar === "*" && path.charAt(position + 1) === "*") {
								position += 2;
								return create("operator", "**");
							}
							if (currentChar === "~" && path.charAt(position + 1) === ">") {
								position += 2;
								return create("operator", "~>");
							}
							if (currentChar === "?" && path.charAt(position + 1) === ":") {
								position += 2;
								return create("operator", "?:");
							}
							if (currentChar === "?" && path.charAt(position + 1) === "?") {
								position += 2;
								return create("operator", "??");
							}
							if (Object.prototype.hasOwnProperty.call(operators, currentChar)) {
								position++;
								return create("operator", currentChar);
							}
							if (currentChar === "\"" || currentChar === "'") {
								var quoteType = currentChar;
								position++;
								var qstr = "";
								while (position < length) {
									currentChar = path.charAt(position);
									if (currentChar === "\\") {
										position++;
										currentChar = path.charAt(position);
										if (Object.prototype.hasOwnProperty.call(escapes, currentChar)) qstr += escapes[currentChar];
										else if (currentChar === "u") {
											var octets = path.substr(position + 1, 4);
											if (/^[0-9a-fA-F]+$/.test(octets)) {
												var codepoint = parseInt(octets, 16);
												qstr += String.fromCharCode(codepoint);
												position += 4;
											} else throw {
												code: "S0104",
												stack: (/* @__PURE__ */ new Error()).stack,
												position
											};
										} else throw {
											code: "S0103",
											stack: (/* @__PURE__ */ new Error()).stack,
											position,
											token: currentChar
										};
									} else if (currentChar === quoteType) {
										position++;
										return create("string", qstr);
									} else qstr += currentChar;
									position++;
								}
								throw {
									code: "S0101",
									stack: (/* @__PURE__ */ new Error()).stack,
									position
								};
							}
							var match = /^-?(0|([1-9][0-9]*))(\.[0-9]+)?([Ee][-+]?[0-9]+)?/.exec(path.substring(position));
							if (match !== null) {
								var num = parseFloat(match[0]);
								if (!isNaN(num) && isFinite(num)) {
									position += match[0].length;
									return create("number", num);
								} else throw {
									code: "S0102",
									stack: (/* @__PURE__ */ new Error()).stack,
									position,
									token: match[0]
								};
							}
							var name;
							if (currentChar === "`") {
								position++;
								var end = path.indexOf("`", position);
								if (end !== -1) {
									name = path.substring(position, end);
									position = end + 1;
									return create("name", name);
								}
								position = length;
								throw {
									code: "S0105",
									stack: (/* @__PURE__ */ new Error()).stack,
									position
								};
							}
							var i = position;
							var ch;
							for (;;) {
								ch = path.charAt(i);
								if (i === length || " 	\n\r\v".indexOf(ch) > -1 || Object.prototype.hasOwnProperty.call(operators, ch)) {
									if (path.charAt(position) === "$") {
										name = path.substring(position + 1, i);
										position = i;
										return create("variable", name);
									} else {
										name = path.substring(position, i);
										position = i;
										switch (name) {
											case "or":
											case "in":
											case "and": return create("operator", name);
											case "true": return create("value", true);
											case "false": return create("value", false);
											case "null": return create("value", null);
											default:
												if (position === length && name === "") return null;
												return create("name", name);
										}
									}
								} else i++;
							}
						};
						return next;
					};
					var parser = function(source, recover) {
						var node;
						var lexer;
						var symbol_table = Object.create(null);
						var errors = [];
						var remainingTokens = function() {
							var remaining = [];
							if (node.id !== "(end)") remaining.push({
								type: node.type,
								value: node.value,
								position: node.position
							});
							var nxt = lexer();
							while (nxt !== null) {
								remaining.push(nxt);
								nxt = lexer();
							}
							return remaining;
						};
						var base_symbol = { nud: function() {
							var err = {
								code: "S0211",
								token: this.value,
								position: this.position
							};
							if (recover) {
								err.remaining = remainingTokens();
								err.type = "error";
								errors.push(err);
								return err;
							} else {
								err.stack = (/* @__PURE__ */ new Error()).stack;
								throw err;
							}
						} };
						var symbol = function(id, bp) {
							var s = symbol_table[id];
							bp = bp || 0;
							if (s) {
								if (bp >= s.lbp) s.lbp = bp;
							} else {
								s = Object.create(base_symbol);
								s.id = s.value = id;
								s.lbp = bp;
								symbol_table[id] = s;
							}
							return s;
						};
						var handleError = function(err) {
							if (recover) {
								err.remaining = remainingTokens();
								errors.push(err);
								var symbol = symbol_table["(error)"];
								node = Object.create(symbol);
								node.error = err;
								node.type = "(error)";
								return node;
							} else {
								err.stack = (/* @__PURE__ */ new Error()).stack;
								throw err;
							}
						};
						var advance = function(id, infix) {
							if (id && node.id !== id) {
								var code;
								if (node.id === "(end)") code = "S0203";
								else code = "S0202";
								return handleError({
									code,
									position: node.position,
									token: node.value,
									value: id
								});
							}
							var next_token = lexer(infix);
							if (next_token === null) {
								node = symbol_table["(end)"];
								node.position = source.length;
								return node;
							}
							var value = next_token.value;
							var type = next_token.type;
							var symbol;
							switch (type) {
								case "name":
								case "variable":
									symbol = symbol_table["(name)"];
									break;
								case "operator":
									symbol = symbol_table[value];
									if (!symbol) return handleError({
										code: "S0204",
										stack: (/* @__PURE__ */ new Error()).stack,
										position: next_token.position,
										token: value
									});
									break;
								case "string":
								case "number":
								case "value":
									symbol = symbol_table["(literal)"];
									break;
								case "regex":
									type = "regex";
									symbol = symbol_table["(regex)"];
									break;
								/* istanbul ignore next */
								default: return handleError({
									code: "S0205",
									stack: (/* @__PURE__ */ new Error()).stack,
									position: next_token.position,
									token: value
								});
							}
							node = Object.create(symbol);
							node.value = value;
							node.type = type;
							node.position = next_token.position;
							return node;
						};
						var expression = function(rbp) {
							var left;
							var t = node;
							advance(null, true);
							left = t.nud();
							while (rbp < node.lbp) {
								t = node;
								advance();
								left = t.led(left);
							}
							return left;
						};
						var terminal = function(id) {
							var s = symbol(id, 0);
							s.nud = function() {
								return this;
							};
						};
						var infix = function(id, bp, led) {
							var bindingPower = bp || operators[id];
							var s = symbol(id, bindingPower);
							s.led = led || function(left) {
								this.lhs = left;
								this.rhs = expression(bindingPower);
								this.type = "binary";
								return this;
							};
							return s;
						};
						var infixr = function(id, bp, led) {
							var s = symbol(id, bp);
							s.led = led;
							return s;
						};
						var prefix = function(id, nud) {
							var s = symbol(id);
							s.nud = nud || function() {
								this.expression = expression(70);
								this.type = "unary";
								return this;
							};
							return s;
						};
						terminal("(end)");
						terminal("(name)");
						terminal("(literal)");
						terminal("(regex)");
						symbol(":");
						symbol(";");
						symbol(",");
						symbol(")");
						symbol("]");
						symbol("}");
						symbol("..");
						infix(".");
						infix("+");
						infix("-");
						infix("*");
						infix("/");
						infix("%");
						infix("=");
						infix("<");
						infix(">");
						infix("!=");
						infix("<=");
						infix(">=");
						infix("&");
						infix("and");
						infix("or");
						infix("in");
						terminal("and");
						terminal("or");
						terminal("in");
						prefix("-");
						infix("~>");
						infix("??", operators["??"], function(left) {
							this.type = "condition";
							this.condition = {
								type: "function",
								value: "(",
								procedure: {
									type: "variable",
									value: "exists"
								},
								arguments: [JSON.parse(JSON.stringify(left))]
							};
							this.then = left;
							this.else = expression(0);
							return this;
						});
						infixr("(error)", 10, function(left) {
							this.lhs = left;
							this.error = node.error;
							this.remaining = remainingTokens();
							this.type = "error";
							return this;
						});
						prefix("*", function() {
							this.type = "wildcard";
							return this;
						});
						prefix("**", function() {
							this.type = "descendant";
							return this;
						});
						prefix("%", function() {
							this.type = "parent";
							return this;
						});
						infix("(", operators["("], function(left) {
							this.procedure = left;
							this.type = "function";
							this.arguments = [];
							if (node.id !== ")") for (;;) {
								if (node.type === "operator" && node.id === "?") {
									this.type = "partial";
									this.arguments.push(node);
									advance("?");
								} else this.arguments.push(expression(0));
								if (node.id !== ",") break;
								advance(",");
							}
							advance(")", true);
							if (left.type === "name" && (left.value === "function" || left.value === "λ")) {
								this.arguments.forEach(function(arg, index) {
									if (arg.type !== "variable") return handleError({
										code: "S0208",
										stack: (/* @__PURE__ */ new Error()).stack,
										position: arg.position,
										token: arg.value,
										value: index + 1
									});
								});
								this.type = "lambda";
								if (node.id === "<") {
									var sigPos = node.position;
									var depth = 1;
									var sig = "<";
									while (depth > 0 && node.id !== "{" && node.id !== "(end)") {
										var tok = advance();
										if (tok.id === ">") depth--;
										else if (tok.id === "<") depth++;
										sig += tok.value;
									}
									advance(">");
									try {
										this.signature = parseSignature(sig);
									} catch (err) {
										err.position = sigPos + err.offset;
										return handleError(err);
									}
								}
								advance("{");
								this.body = expression(0);
								advance("}");
							}
							return this;
						});
						prefix("(", function() {
							var expressions = [];
							while (node.id !== ")") {
								expressions.push(expression(0));
								if (node.id !== ";") break;
								advance(";");
							}
							advance(")", true);
							this.type = "block";
							this.expressions = expressions;
							return this;
						});
						prefix("[", function() {
							var a = [];
							if (node.id !== "]") for (;;) {
								var item = expression(0);
								if (node.id === "..") {
									var range = {
										type: "binary",
										value: "..",
										position: node.position,
										lhs: item
									};
									advance("..");
									range.rhs = expression(0);
									item = range;
								}
								a.push(item);
								if (node.id !== ",") break;
								advance(",");
							}
							advance("]", true);
							this.expressions = a;
							this.type = "unary";
							return this;
						});
						infix("[", operators["["], function(left) {
							if (node.id === "]") {
								var step = left;
								while (step && step.type === "binary" && step.value === "[") step = step.lhs;
								step.keepArray = true;
								advance("]");
								return left;
							} else {
								this.lhs = left;
								this.rhs = expression(operators["]"]);
								this.type = "binary";
								advance("]", true);
								return this;
							}
						});
						infix("^", operators["^"], function(left) {
							advance("(");
							var terms = [];
							for (;;) {
								var term = { descending: false };
								if (node.id === "<") advance("<");
								else if (node.id === ">") {
									term.descending = true;
									advance(">");
								}
								term.expression = expression(0);
								terms.push(term);
								if (node.id !== ",") break;
								advance(",");
							}
							advance(")");
							this.lhs = left;
							this.rhs = terms;
							this.type = "binary";
							return this;
						});
						var objectParser = function(left) {
							var a = [];
							if (node.id !== "}") for (;;) {
								var n = expression(0);
								advance(":");
								var v = expression(0);
								a.push([n, v]);
								if (node.id !== ",") break;
								advance(",");
							}
							advance("}", true);
							if (typeof left === "undefined") {
								this.lhs = a;
								this.type = "unary";
							} else {
								this.lhs = left;
								this.rhs = a;
								this.type = "binary";
							}
							return this;
						};
						prefix("{", objectParser);
						infix("{", operators["{"], objectParser);
						infixr(":=", operators[":="], function(left) {
							if (left.type !== "variable") return handleError({
								code: "S0212",
								stack: (/* @__PURE__ */ new Error()).stack,
								position: left.position,
								token: left.value
							});
							this.lhs = left;
							this.rhs = expression(operators[":="] - 1);
							this.type = "binary";
							return this;
						});
						infix("@", operators["@"], function(left) {
							this.lhs = left;
							this.rhs = expression(operators["@"]);
							if (this.rhs.type !== "variable") return handleError({
								code: "S0214",
								stack: (/* @__PURE__ */ new Error()).stack,
								position: this.rhs.position,
								token: "@"
							});
							this.type = "binary";
							return this;
						});
						infix("#", operators["#"], function(left) {
							this.lhs = left;
							this.rhs = expression(operators["#"]);
							if (this.rhs.type !== "variable") return handleError({
								code: "S0214",
								stack: (/* @__PURE__ */ new Error()).stack,
								position: this.rhs.position,
								token: "#"
							});
							this.type = "binary";
							return this;
						});
						infix("?", operators["?"], function(left) {
							this.type = "condition";
							this.condition = left;
							this.then = expression(0);
							if (node.id === ":") {
								advance(":");
								this.else = expression(0);
							}
							return this;
						});
						infix("?:", operators["?:"], function(left) {
							this.type = "condition";
							this.condition = JSON.parse(JSON.stringify(left));
							this.then = left;
							this.else = expression(0);
							return this;
						});
						prefix("|", function() {
							this.type = "transform";
							this.pattern = expression(0);
							advance("|");
							this.update = expression(0);
							if (node.id === ",") {
								advance(",");
								this.delete = expression(0);
							}
							advance("|");
							return this;
						});
						var tailCallOptimize = function(expr) {
							var result;
							if (expr.type === "function" && !expr.predicate) {
								var thunk = {
									type: "lambda",
									thunk: true,
									arguments: [],
									position: expr.position
								};
								thunk.body = expr;
								result = thunk;
							} else if (expr.type === "condition") {
								expr.then = tailCallOptimize(expr.then);
								if (typeof expr.else !== "undefined") expr.else = tailCallOptimize(expr.else);
								result = expr;
							} else if (expr.type === "block") {
								var length = expr.expressions.length;
								if (length > 0) expr.expressions[length - 1] = tailCallOptimize(expr.expressions[length - 1]);
								result = expr;
							} else result = expr;
							return result;
						};
						var ancestorLabel = 0;
						var ancestorIndex = 0;
						var ancestry = [];
						var seekParent = function(node, slot) {
							switch (node.type) {
								case "name":
								case "wildcard":
									slot.level--;
									if (slot.level === 0) {
										if (typeof node.ancestor === "undefined") node.ancestor = slot;
										else {
											ancestry[slot.index].slot.label = node.ancestor.label;
											node.ancestor = slot;
										}
										node.tuple = true;
									}
									break;
								case "parent":
									slot.level++;
									break;
								case "block":
									if (node.expressions.length > 0) {
										node.tuple = true;
										slot = seekParent(node.expressions[node.expressions.length - 1], slot);
									}
									break;
								case "path":
									node.tuple = true;
									var index = node.steps.length - 1;
									slot = seekParent(node.steps[index--], slot);
									while (slot.level > 0 && index >= 0) slot = seekParent(node.steps[index--], slot);
									break;
								default: throw {
									code: "S0217",
									token: node.type,
									position: node.position
								};
							}
							return slot;
						};
						var pushAncestry = function(result, value) {
							if (typeof value.seekingParent !== "undefined" || value.type === "parent") {
								var slots = typeof value.seekingParent !== "undefined" ? value.seekingParent : [];
								if (value.type === "parent") slots.push(value.slot);
								if (typeof result.seekingParent === "undefined") result.seekingParent = slots;
								else Array.prototype.push.apply(result.seekingParent, slots);
							}
						};
						var resolveAncestry = function(path) {
							var index = path.steps.length - 1;
							var laststep = path.steps[index];
							var slots = typeof laststep.seekingParent !== "undefined" ? laststep.seekingParent : [];
							if (laststep.type === "parent") slots.push(laststep.slot);
							for (var is = 0; is < slots.length; is++) {
								var slot = slots[is];
								index = path.steps.length - 2;
								while (slot.level > 0) {
									if (index < 0) {
										if (typeof path.seekingParent === "undefined") path.seekingParent = [slot];
										else path.seekingParent.push(slot);
										break;
									}
									var step = path.steps[index--];
									while (index >= 0 && step.focus && path.steps[index].focus) step = path.steps[index--];
									slot = seekParent(step, slot);
								}
							}
						};
						var processAST = function(expr) {
							var result;
							switch (expr.type) {
								case "binary":
									switch (expr.value) {
										case ".":
											var lstep = processAST(expr.lhs);
											if (lstep.type === "path") result = lstep;
											else result = {
												type: "path",
												steps: [lstep]
											};
											if (lstep.type === "parent") result.seekingParent = [lstep.slot];
											var rest = processAST(expr.rhs);
											if (rest.type === "path") Array.prototype.push.apply(result.steps, rest.steps);
											else {
												if (typeof rest.predicate !== "undefined") {
													rest.stages = rest.predicate;
													delete rest.predicate;
												}
												result.steps.push(rest);
											}
											result.steps.filter(function(step) {
												if (step.type === "number" || step.type === "value") throw {
													code: "S0213",
													stack: (/* @__PURE__ */ new Error()).stack,
													position: step.position,
													value: step.value
												};
												return step.type === "string";
											}).forEach(function(lit) {
												lit.type = "name";
											});
											if (result.steps.filter(function(step) {
												return step.keepArray === true;
											}).length > 0) result.keepSingletonArray = true;
											var firststep = result.steps[0];
											if (firststep.type === "unary" && firststep.value === "[") firststep.consarray = true;
											var laststep = result.steps[result.steps.length - 1];
											if (laststep.type === "unary" && laststep.value === "[") laststep.consarray = true;
											resolveAncestry(result);
											break;
										case "[":
											result = processAST(expr.lhs);
											var step = result;
											var type = "predicate";
											if (result.type === "path") {
												step = result.steps[result.steps.length - 1];
												type = "stages";
											}
											if (typeof step.group !== "undefined") throw {
												code: "S0209",
												stack: (/* @__PURE__ */ new Error()).stack,
												position: expr.position
											};
											if (typeof step[type] === "undefined") step[type] = [];
											var predicate = processAST(expr.rhs);
											if (typeof predicate.seekingParent !== "undefined") {
												predicate.seekingParent.forEach((slot) => {
													if (slot.level === 1) seekParent(step, slot);
													else slot.level--;
												});
												pushAncestry(step, predicate);
											}
											step[type].push({
												type: "filter",
												expr: predicate,
												position: expr.position
											});
											break;
										case "{":
											result = processAST(expr.lhs);
											if (typeof result.group !== "undefined") throw {
												code: "S0210",
												stack: (/* @__PURE__ */ new Error()).stack,
												position: expr.position
											};
											result.group = {
												lhs: expr.rhs.map(function(pair) {
													return [processAST(pair[0]), processAST(pair[1])];
												}),
												position: expr.position
											};
											break;
										case "^":
											result = processAST(expr.lhs);
											if (result.type !== "path") result = {
												type: "path",
												steps: [result]
											};
											var sortStep = {
												type: "sort",
												position: expr.position
											};
											sortStep.terms = expr.rhs.map(function(terms) {
												var expression = processAST(terms.expression);
												pushAncestry(sortStep, expression);
												return {
													descending: terms.descending,
													expression
												};
											});
											result.steps.push(sortStep);
											resolveAncestry(result);
											break;
										case ":=":
											result = {
												type: "bind",
												value: expr.value,
												position: expr.position
											};
											result.lhs = processAST(expr.lhs);
											result.rhs = processAST(expr.rhs);
											pushAncestry(result, result.rhs);
											break;
										case "@":
											result = processAST(expr.lhs);
											step = result;
											if (result.type === "path") step = result.steps[result.steps.length - 1];
											if (typeof step.stages !== "undefined" || typeof step.predicate !== "undefined") throw {
												code: "S0215",
												stack: (/* @__PURE__ */ new Error()).stack,
												position: expr.position
											};
											if (step.type === "sort") throw {
												code: "S0216",
												stack: (/* @__PURE__ */ new Error()).stack,
												position: expr.position
											};
											if (expr.keepArray) step.keepArray = true;
											step.focus = expr.rhs.value;
											step.tuple = true;
											break;
										case "#":
											result = processAST(expr.lhs);
											step = result;
											if (result.type === "path") step = result.steps[result.steps.length - 1];
											else {
												result = {
													type: "path",
													steps: [result]
												};
												if (typeof step.predicate !== "undefined") {
													step.stages = step.predicate;
													delete step.predicate;
												}
											}
											if (typeof step.stages === "undefined") step.index = expr.rhs.value;
											else step.stages.push({
												type: "index",
												value: expr.rhs.value,
												position: expr.position
											});
											step.tuple = true;
											break;
										case "~>":
											result = {
												type: "apply",
												value: expr.value,
												position: expr.position
											};
											result.lhs = processAST(expr.lhs);
											result.rhs = processAST(expr.rhs);
											result.keepArray = result.lhs.keepArray || result.rhs.keepArray;
											break;
										default:
											result = {
												type: expr.type,
												value: expr.value,
												position: expr.position
											};
											result.lhs = processAST(expr.lhs);
											result.rhs = processAST(expr.rhs);
											pushAncestry(result, result.lhs);
											pushAncestry(result, result.rhs);
									}
									break;
								case "unary":
									result = {
										type: expr.type,
										value: expr.value,
										position: expr.position
									};
									if (expr.value === "[") result.expressions = expr.expressions.map(function(item) {
										var value = processAST(item);
										pushAncestry(result, value);
										return value;
									});
									else if (expr.value === "{") result.lhs = expr.lhs.map(function(pair) {
										var key = processAST(pair[0]);
										pushAncestry(result, key);
										var value = processAST(pair[1]);
										pushAncestry(result, value);
										return [key, value];
									});
									else {
										result.expression = processAST(expr.expression);
										if (expr.value === "-" && result.expression.type === "number") {
											result = result.expression;
											result.value = -result.value;
										} else pushAncestry(result, result.expression);
									}
									break;
								case "function":
								case "partial":
									result = {
										type: expr.type,
										name: expr.name,
										value: expr.value,
										position: expr.position
									};
									result.arguments = expr.arguments.map(function(arg) {
										var argAST = processAST(arg);
										pushAncestry(result, argAST);
										return argAST;
									});
									result.procedure = processAST(expr.procedure);
									break;
								case "lambda":
									result = {
										type: expr.type,
										arguments: expr.arguments,
										signature: expr.signature,
										position: expr.position
									};
									var body = processAST(expr.body);
									result.body = tailCallOptimize(body);
									break;
								case "condition":
									result = {
										type: expr.type,
										position: expr.position
									};
									result.condition = processAST(expr.condition);
									pushAncestry(result, result.condition);
									result.then = processAST(expr.then);
									pushAncestry(result, result.then);
									if (typeof expr.else !== "undefined") {
										result.else = processAST(expr.else);
										pushAncestry(result, result.else);
									}
									break;
								case "transform":
									result = {
										type: expr.type,
										position: expr.position
									};
									result.pattern = processAST(expr.pattern);
									result.update = processAST(expr.update);
									if (typeof expr.delete !== "undefined") result.delete = processAST(expr.delete);
									break;
								case "block":
									result = {
										type: expr.type,
										position: expr.position
									};
									result.expressions = expr.expressions.map(function(item) {
										var part = processAST(item);
										pushAncestry(result, part);
										if (part.consarray || part.type === "path" && part.steps[0].consarray) result.consarray = true;
										return part;
									});
									break;
								case "name":
									result = {
										type: "path",
										steps: [expr]
									};
									if (expr.keepArray) result.keepSingletonArray = true;
									break;
								case "parent":
									result = {
										type: "parent",
										slot: {
											label: "!" + ancestorLabel++,
											level: 1,
											index: ancestorIndex++
										}
									};
									ancestry.push(result);
									break;
								case "string":
								case "number":
								case "value":
								case "wildcard":
								case "descendant":
								case "variable":
								case "regex":
									result = expr;
									break;
								case "operator":
									if (expr.value === "and" || expr.value === "or" || expr.value === "in") {
										expr.type = "name";
										result = processAST(expr);
									} else if (expr.value === "?") result = expr;
									else throw {
										code: "S0201",
										stack: (/* @__PURE__ */ new Error()).stack,
										position: expr.position,
										token: expr.value
									};
									break;
								case "error":
									result = expr;
									if (expr.lhs) result = processAST(expr.lhs);
									break;
								default:
									var code = "S0206";
									/* istanbul ignore else */
									if (expr.id === "(end)") code = "S0207";
									var err = {
										code,
										position: expr.position,
										token: expr.value
									};
									if (recover) {
										errors.push(err);
										return {
											type: "error",
											error: err
										};
									} else {
										err.stack = (/* @__PURE__ */ new Error()).stack;
										throw err;
									}
							}
							if (expr.keepArray) result.keepArray = true;
							return result;
						};
						lexer = tokenizer(source);
						advance();
						var expr = expression(0);
						if (node.id !== "(end)") handleError({
							code: "S0201",
							position: node.position,
							token: node.value
						});
						expr = processAST(expr);
						if (expr.type === "parent" || typeof expr.seekingParent !== "undefined") throw {
							code: "S0217",
							token: expr.type,
							position: expr.position
						};
						if (errors.length > 0) expr.errors = errors;
						return expr;
					};
					return parser;
				})();
			}, { "./signature": 5 }],
			5: [function(require, module, exports) {
				/**
				* © Copyright IBM Corp. 2016, 2018 All Rights Reserved
				*   Project name: JSONata
				*   This project is licensed under the MIT License, see LICENSE
				*/
				var utils = require("./utils");
				module.exports = (() => {
					"use strict";
					var arraySignatureMapping = {
						"a": "arrays",
						"b": "booleans",
						"f": "functions",
						"n": "numbers",
						"o": "objects",
						"s": "strings"
					};
					/**
					* Parses a function signature definition and returns a validation function
					* @param {string} signature - the signature between the <angle brackets>
					* @returns {Function} validation function
					*/
					function parseSignature(signature) {
						var position = 1;
						var params = [];
						var param = Object.create(null);
						var prevParam = param;
						while (position < signature.length) {
							var symbol = signature.charAt(position);
							if (symbol === ":") break;
							var next = function() {
								params.push(param);
								prevParam = param;
								param = Object.create(null);
							};
							var findClosingBracket = function(str, start, openSymbol, closeSymbol) {
								var depth = 1;
								var position = start;
								while (position < str.length) {
									position++;
									symbol = str.charAt(position);
									if (symbol === closeSymbol) {
										depth--;
										if (depth === 0) break;
									} else if (symbol === openSymbol) depth++;
								}
								return position;
							};
							switch (symbol) {
								case "s":
								case "n":
								case "b":
								case "l":
								case "o":
									param.regex = "[" + symbol + "m]";
									param.type = symbol;
									next();
									break;
								case "a":
									param.regex = "[asnblfom]";
									param.type = symbol;
									param.array = true;
									next();
									break;
								case "f":
									param.regex = "f";
									param.type = symbol;
									next();
									break;
								case "j":
									param.regex = "[asnblom]";
									param.type = symbol;
									next();
									break;
								case "x":
									param.regex = "[asnblfom]";
									param.type = symbol;
									next();
									break;
								case "-":
									prevParam.context = true;
									prevParam.contextRegex = new RegExp(prevParam.regex);
									prevParam.regex += "?";
									break;
								case "?":
								case "+":
									prevParam.regex += symbol;
									break;
								case "(":
									var endParen = findClosingBracket(signature, position, "(", ")");
									var choice = signature.substring(position + 1, endParen);
									if (choice.indexOf("<") === -1) param.regex = "[" + choice + "m]";
									else throw {
										code: "S0402",
										stack: (/* @__PURE__ */ new Error()).stack,
										value: choice,
										offset: position
									};
									param.type = "(" + choice + ")";
									position = endParen;
									next();
									break;
								case "<": if (prevParam.type === "a" || prevParam.type === "f") {
									var endPos = findClosingBracket(signature, position, "<", ">");
									prevParam.subtype = signature.substring(position + 1, endPos);
									position = endPos;
								} else throw {
									code: "S0401",
									stack: (/* @__PURE__ */ new Error()).stack,
									value: prevParam.type,
									offset: position
								};
							}
							position++;
						}
						var regexStr = "^" + params.map(function(param) {
							return "(" + param.regex + ")";
						}).join("") + "$";
						var regex = new RegExp(regexStr);
						var getSymbol = function(value) {
							var symbol;
							if (utils.isFunction(value)) symbol = "f";
							else switch (typeof value) {
								case "string":
									symbol = "s";
									break;
								case "number":
									symbol = "n";
									break;
								case "boolean":
									symbol = "b";
									break;
								case "object":
									if (value === null) symbol = "l";
									else if (Array.isArray(value)) symbol = "a";
									else symbol = "o";
									break;
								default: symbol = "m";
							}
							return symbol;
						};
						var throwValidationError = function(badArgs, badSig) {
							var partialPattern = "^";
							var goodTo = 0;
							for (var index = 0; index < params.length; index++) {
								partialPattern += params[index].regex;
								var match = badSig.match(partialPattern);
								if (match === null) throw {
									code: "T0410",
									stack: (/* @__PURE__ */ new Error()).stack,
									value: badArgs[goodTo],
									index: goodTo + 1
								};
								goodTo = match[0].length;
							}
							throw {
								code: "T0410",
								stack: (/* @__PURE__ */ new Error()).stack,
								value: badArgs[goodTo],
								index: goodTo + 1
							};
						};
						return {
							definition: signature,
							validate: function(args, context) {
								var suppliedSig = "";
								args.forEach(function(arg) {
									suppliedSig += getSymbol(arg);
								});
								var isValid = regex.exec(suppliedSig);
								if (isValid) {
									var validatedArgs = [];
									var argIndex = 0;
									params.forEach(function(param, index) {
										var arg = args[argIndex];
										var match = isValid[index + 1];
										if (match === "") {
											if (param.context && param.contextRegex) {
												var contextType = getSymbol(context);
												if (param.contextRegex.test(contextType)) validatedArgs.push(context);
												else throw {
													code: "T0411",
													stack: (/* @__PURE__ */ new Error()).stack,
													value: context,
													index: argIndex + 1
												};
											} else {
												validatedArgs.push(arg);
												argIndex++;
											}
										} else match.split("").forEach(function(single) {
											arg = args[argIndex];
											if (param.type === "a") {
												if (single === "m") arg = void 0;
												else {
													var arrayOK = true;
													if (typeof param.subtype !== "undefined") {
														if (single !== "a" && match !== param.subtype) arrayOK = false;
														else if (single === "a") {
															if (arg.length > 0) {
																var itemType = getSymbol(arg[0]);
																if (itemType !== param.subtype.charAt(0)) arrayOK = false;
																else arrayOK = arg.filter(function(val) {
																	return getSymbol(val) !== itemType;
																}).length === 0;
															}
														}
													}
													if (!arrayOK) throw {
														code: "T0412",
														stack: (/* @__PURE__ */ new Error()).stack,
														value: arg,
														index: argIndex + 1,
														type: arraySignatureMapping[param.subtype]
													};
													if (single !== "a") arg = [arg];
												}
												validatedArgs.push(arg);
												argIndex++;
											} else {
												validatedArgs.push(arg);
												argIndex++;
											}
										});
									});
									return validatedArgs;
								}
								throwValidationError(args, suppliedSig);
							}
						};
					}
					return parseSignature;
				})();
			}, { "./utils": 6 }],
			6: [function(require, module, exports) {
				module.exports = (() => {
					"use strict";
					/**
					* Check if value is a finite number
					* @param {float} n - number to evaluate
					* @returns {boolean} True if n is a finite number
					*/
					function isNumeric(n) {
						var isNum = false;
						if (typeof n === "number") {
							isNum = !isNaN(n);
							if (isNum && !isFinite(n)) throw {
								code: "D1001",
								value: n,
								stack: (/* @__PURE__ */ new Error()).stack
							};
						}
						return isNum;
					}
					/**
					* Returns true if the arg is an array of strings
					* @param {*} arg - the item to test
					* @returns {boolean} True if arg is an array of strings
					*/
					function isArrayOfStrings(arg) {
						var result = false;
						/* istanbul ignore else */
						if (Array.isArray(arg)) result = arg.filter(function(item) {
							return typeof item !== "string";
						}).length === 0;
						return result;
					}
					/**
					* Returns true if the arg is an array of numbers
					* @param {*} arg - the item to test
					* @returns {boolean} True if arg is an array of numbers
					*/
					function isArrayOfNumbers(arg) {
						var result = false;
						if (Array.isArray(arg)) result = arg.filter(function(item) {
							return !isNumeric(item);
						}).length === 0;
						return result;
					}
					/**
					* Tests if a value is a sequence
					* @param {*} value the value to test
					* @returns {boolean} true if it's a sequence
					*/
					function isSequence(value) {
						return value.sequence === true && Array.isArray(value);
					}
					/**
					*
					* @param {Object} arg - expression to test
					* @returns {boolean} - true if it is a function (lambda or built-in)
					*/
					function isFunction(arg) {
						return arg && (arg._jsonata_function === true || arg._jsonata_lambda === true) || typeof arg === "function";
					}
					/**
					* Returns the arity (number of arguments) of the function
					* @param {*} func - the function
					* @returns {*} - the arity
					*/
					function getFunctionArity(func) {
						return typeof func.arity === "number" ? func.arity : typeof func.implementation === "function" ? func.implementation.length : typeof func.length === "number" ? func.length : func.arguments.length;
					}
					/**
					* Tests whether arg is a lambda function
					* @param {*} arg - the value to test
					* @returns {boolean} - true if it is a lambda function
					*/
					function isLambda(arg) {
						return arg && arg._jsonata_lambda === true;
					}
					// istanbul ignore next
					var iteratorSymbol = (typeof Symbol === "function" ? Symbol : {}).iterator || "@@iterator";
					/**
					* @param {Object} arg - expression to test
					* @returns {boolean} - true if it is iterable
					*/
					function isIterable(arg) {
						return typeof arg === "object" && arg !== null && iteratorSymbol in arg && "next" in arg && typeof arg.next === "function";
					}
					/**
					* Compares two values for equality
					* @param {*} lhs first value
					* @param {*} rhs second value
					* @returns {boolean} true if they are deep equal
					*/
					function isDeepEqual(lhs, rhs) {
						if (lhs === rhs) return true;
						if (typeof lhs === "object" && typeof rhs === "object" && lhs !== null && rhs !== null) {
							if (Array.isArray(lhs) && Array.isArray(rhs)) {
								if (lhs.length !== rhs.length) return false;
								for (var ii = 0; ii < lhs.length; ii++) if (!isDeepEqual(lhs[ii], rhs[ii])) return false;
								return true;
							}
							var lkeys = Object.getOwnPropertyNames(lhs);
							var rkeys = Object.getOwnPropertyNames(rhs);
							if (lkeys.length !== rkeys.length) return false;
							lkeys = lkeys.sort();
							rkeys = rkeys.sort();
							for (ii = 0; ii < lkeys.length; ii++) if (lkeys[ii] !== rkeys[ii]) return false;
							for (ii = 0; ii < lkeys.length; ii++) {
								var key = lkeys[ii];
								if (!isDeepEqual(lhs[key], rhs[key])) return false;
							}
							return true;
						}
						return false;
					}
					/**
					* @param {Object} arg - expression to test
					* @returns {boolean} - true if it is a promise
					*/
					function isPromise(arg) {
						return typeof arg === "object" && arg !== null && "then" in arg && typeof arg.then === "function";
					}
					/**
					* converts a string to an array of characters
					* @param {string} str - the input string
					* @returns {Array} - the array of characters
					*/
					function stringToArray(str) {
						var arr = [];
						for (let char of str) arr.push(char);
						return arr;
					}
					return {
						isNumeric,
						isArrayOfStrings,
						isArrayOfNumbers,
						isSequence,
						isFunction,
						isLambda,
						isIterable,
						getFunctionArity,
						isDeepEqual,
						stringToArray,
						isPromise
					};
				})();
			}, {}]
		}, {}, [3])(3);
	});
})))(), 1);
/**
* Determine if a number should display 1 decimal place.
* Shows decimal only when the first decimal digit is non-zero.
*/
var shouldShowDecimal = (value) => {
	return Math.round(value * 10) / 10 % 1 !== 0;
};
var getNumberOptions = (credits) => ({
	minimumFractionDigits: 0,
	maximumFractionDigits: shouldShowDecimal(credits) ? 1 : 0
});
var formatCreditsValue = (usd) => {
	const rawCredits = usd * 211;
	return formatCredits({
		value: rawCredits,
		numberOptions: getNumberOptions(rawCredits)
	});
};
var makePrefix = (approximate) => approximate ? "~" : "";
var makeSuffix = (suffix) => suffix ?? "/Run";
var appendNote = (note) => note ? ` ${note}` : "";
var formatCreditsLabel = (usd, { suffix, note, approximate } = {}) => `${makePrefix(approximate)}${formatCreditsValue(usd)} credits${makeSuffix(suffix)}${appendNote(note)}`;
var formatCreditsRangeValue = (minUsd, maxUsd) => {
	const min = formatCreditsValue(minUsd);
	const max = formatCreditsValue(maxUsd);
	return min === max ? min : `${min}-${max}`;
};
var formatCreditsRangeLabel = (minUsd, maxUsd, { suffix, note, approximate } = {}) => {
	const rangeValue = formatCreditsRangeValue(minUsd, maxUsd);
	return `${makePrefix(approximate)}${rangeValue} credits${makeSuffix(suffix)}${appendNote(note)}`;
};
var formatCreditsListValue = (usdValues, separator = "/") => {
	return usdValues.map((value) => formatCreditsValue(value)).join(separator);
};
var formatCreditsListLabel = (usdValues, { suffix, note, approximate, separator } = {}) => {
	const value = formatCreditsListValue(usdValues, separator);
	return `${makePrefix(approximate)}${value} credits${makeSuffix(suffix)}${appendNote(note)}`;
};
/** Type guard to validate that a value is a PricingResult. */
var isPricingResult = (value) => {
	if (typeof value !== "object" || value === null || !("type" in value)) return false;
	switch (value.type) {
		case "text": return "text" in value && typeof value.text === "string";
		case "usd": return "usd" in value && typeof value.usd === "number";
		case "range_usd": return "min_usd" in value && typeof value.min_usd === "number" && "max_usd" in value && typeof value.max_usd === "number";
		case "list_usd": return "usd" in value && Array.isArray(value.usd) && value.usd.every((usd) => typeof usd === "number");
		default: return false;
	}
};
var asFiniteNumber = (v) => {
	if (v === null || v === void 0) return null;
	if (typeof v === "number") return Number.isFinite(v) ? v : null;
	if (typeof v === "string") {
		const t = v.trim();
		if (t === "") return null;
		const n = Number(t);
		return Number.isFinite(n) ? n : null;
	}
	return null;
};
/**
* Normalize widget value based on its declared type.
* Returns the value in its natural type for simpler JSONata expressions.
*/
var normalizeWidgetValue = (raw, declaredType) => {
	if (raw === void 0 || raw === null) return null;
	const upperType = declaredType.toUpperCase();
	if (upperType === "INT" || upperType === "FLOAT") return asFiniteNumber(raw);
	if (upperType === "BOOLEAN") {
		if (typeof raw === "boolean") return raw;
		if (typeof raw === "string") {
			const ls = raw.trim().toLowerCase();
			if (ls === "true") return true;
			if (ls === "false") return false;
		}
		return null;
	}
	if (upperType === "COMBO") {
		if (typeof raw === "number") return raw;
		if (typeof raw === "boolean") return raw;
		return String(raw).trim().toLowerCase();
	}
	return String(raw).trim().toLowerCase();
};
/**
* Format a PricingResult into a display string.
* @param result - The pricing result from JSONata evaluation
* @param options - Formatting options
* @returns Formatted string, e.g. "10 credits/Run" or "10" if valueOnly
*/
var formatPricingResult = (result, options = {}) => {
	const { valueOnly = false, defaults = {} } = options;
	if (result && typeof result === "object" && !("type" in result) && "usd" in result) {
		const usd = asFiniteNumber(result.usd);
		if (usd === null) return "";
		if (valueOnly) return formatCreditsValue(usd);
		return formatCreditsLabel(usd, defaults);
	}
	if (!isPricingResult(result)) {
		if (result !== void 0 && result !== null) console.warn("[pricing/jsonata] invalid result format:", result);
		return "";
	}
	if (result.type === "text") return result.text;
	if (result.type === "usd") {
		const usd = asFiniteNumber(result.usd);
		if (usd === null) return "";
		const fmt = {
			...defaults,
			...result.format
		};
		if (valueOnly) return `${fmt.approximate ? "~" : ""}${formatCreditsValue(usd)}`;
		return formatCreditsLabel(usd, fmt);
	}
	if (result.type === "range_usd") {
		const minUsd = asFiniteNumber(result.min_usd);
		const maxUsd = asFiniteNumber(result.max_usd);
		if (minUsd === null || maxUsd === null) return "";
		const fmt = {
			...defaults,
			...result.format
		};
		if (valueOnly) return `${fmt.approximate ? "~" : ""}${formatCreditsRangeValue(minUsd, maxUsd)}`;
		return formatCreditsRangeLabel(minUsd, maxUsd, fmt);
	}
	{
		const usdValues = result.usd.map(asFiniteNumber).filter((x) => x != null);
		if (usdValues.length === 0) return "";
		const fmt = {
			...defaults,
			...result.format
		};
		if (valueOnly) return `${fmt.approximate ? "~" : ""}${formatCreditsListValue(usdValues, fmt.separator)}`;
		return formatCreditsListLabel(usdValues, fmt);
	}
};
var compileRule = (rule) => {
	try {
		return {
			...rule,
			_compiled: (0, import_jsonata.default)(rule.expr)
		};
	} catch (e) {
		console.error("[pricing/jsonata] failed to compile expr:", rule.expr, e);
		return {
			...rule,
			_compiled: null
		};
	}
};
var compiledRulesCache = /* @__PURE__ */ new Map();
/**
* Convert a PriceBadge from node definition to a JsonataPricingRule.
*/
var priceBadgeToRule = (priceBadge) => ({
	engine: priceBadge.engine,
	depends_on: priceBadge.depends_on,
	expr: priceBadge.expr
});
/**
* Get or compile a pricing rule for a node type.
*/
var getCompiledRuleForNodeType = (nodeName, priceBadge) => {
	if (!priceBadge) return null;
	const rule = priceBadgeToRule(priceBadge);
	const signature = JSON.stringify(rule);
	const cached = compiledRulesCache.get(nodeName);
	if (cached?.signature === signature) return cached.rule;
	const compiled = compileRule(rule);
	compiledRulesCache.set(nodeName, {
		signature,
		rule: compiled
	});
	return compiled;
};
/**
* Extract default value from an input spec.
*/
function extractDefaultFromSpec(spec) {
	const specOptions = spec[1];
	if (typeof specOptions === "object" && specOptions && "default" in specOptions) return specOptions.default;
	if (typeof specOptions === "object" && specOptions && "options" in specOptions && Array.isArray(specOptions.options) && specOptions.options.length > 0) {
		const firstOption = specOptions.options[0];
		if (typeof firstOption === "object" && firstOption !== null && "key" in firstOption) return firstOption.key;
		return firstOption;
	}
	if (Array.isArray(spec[0]) && spec[0].length > 0) return spec[0][0];
	return null;
}
/**
* Evaluate pricing for a node definition using default widget values.
* Used for NodePricingBadge where no LGraphNode instance exists.
* Results are memoized by the pricing rule and input definitions.
*/
var evaluateNodeDefPricing = memoize(async (nodeDef) => {
	const priceBadge = nodeDef.price_badge;
	if (!priceBadge?.expr) return "";
	const rule = getCompiledRuleForNodeType(nodeDef.name, priceBadge);
	if (!rule?._compiled) return "";
	try {
		const allInputs = {
			...nodeDef.input?.required,
			...nodeDef.input?.optional
		};
		const widgets = {};
		for (const dep of priceBadge.depends_on.widgets) {
			const spec = allInputs[dep.name];
			let rawValue = null;
			if (Array.isArray(spec)) rawValue = extractDefaultFromSpec(spec);
			widgets[dep.name] = normalizeWidgetValue(rawValue, dep.type);
		}
		if (Object.values(widgets).some((value) => value === null)) return "";
		const inputs = {};
		for (const name of priceBadge.depends_on.inputs) inputs[name] = { connected: false };
		const inputGroups = {};
		for (const groupName of priceBadge.depends_on.input_groups) inputGroups[groupName] = 0;
		const context = {
			widgets,
			inputs,
			inputGroups
		};
		return formatPricingResult(await rule._compiled.evaluate(context), { valueOnly: true });
	} catch (e) {
		console.error("[evaluateNodeDefPricing] error:", e);
		return "";
	}
}, { getCacheKey: (nodeDef) => JSON.stringify([
	nodeDef.name,
	nodeDef.price_badge,
	nodeDef.input
]) });
var PER_RUN_SUFFIX = "/Run";
var INVALID_PRICE = {
	basis: "unpriced",
	reason: "invalid"
};
var AMBIGUOUS_PRICE = {
	basis: "unpriced",
	reason: "ambiguous"
};
function declaredUnit(suffix) {
	return (suffix ?? PER_RUN_SUFFIX).trim().replace(/^\//, "");
}
function isUsableBound(usd) {
	return usd !== null && usd >= 0;
}
function numericBasis(minUsd, maxUsd, format) {
	const suffix = format?.suffix;
	if (suffix !== void 0 && typeof suffix !== "string") return INVALID_PRICE;
	const unit = declaredUnit(suffix);
	if (unit === "") return AMBIGUOUS_PRICE;
	const approximate = !!format?.approximate;
	if (unit.toLowerCase() === "run") return format?.note === void 0 ? {
		basis: "per-run",
		minUsd,
		maxUsd,
		approximate
	} : AMBIGUOUS_PRICE;
	return {
		basis: "per-unit",
		unit,
		minUsd,
		maxUsd,
		approximate
	};
}
function classifyScalar(usd, format) {
	const value = asFiniteNumber(usd);
	if (!isUsableBound(value)) return INVALID_PRICE;
	return numericBasis(value, value, format);
}
function classifyRange(result) {
	const minUsd = asFiniteNumber(result.min_usd);
	const maxUsd = asFiniteNumber(result.max_usd);
	if (!isUsableBound(minUsd) || !isUsableBound(maxUsd)) return INVALID_PRICE;
	return numericBasis(Math.min(minUsd, maxUsd), Math.max(minUsd, maxUsd), result.format);
}
function classifyList(result) {
	if (result.usd.length === 0) return INVALID_PRICE;
	let minUsd = Number.POSITIVE_INFINITY;
	let maxUsd = Number.NEGATIVE_INFINITY;
	for (const entry of result.usd) {
		const usd = asFiniteNumber(entry);
		if (!isUsableBound(usd)) return INVALID_PRICE;
		minUsd = Math.min(minUsd, usd);
		maxUsd = Math.max(maxUsd, usd);
	}
	const basis = numericBasis(minUsd, maxUsd, result.format);
	if (basis.basis === "per-run" && result.usd.length > 1) return AMBIGUOUS_PRICE;
	return basis;
}
function isLegacyUsdResult(result) {
	return !!result && typeof result === "object" && !("type" in result) && "usd" in result;
}
/** Read an evaluated pricing result as a per-run cost basis, failing closed. */
function classifyPricingResult(result) {
	if (isLegacyUsdResult(result)) return classifyScalar(result.usd, void 0);
	if (!isPricingResult(result)) return INVALID_PRICE;
	switch (result.type) {
		case "text": return {
			basis: "unpriced",
			reason: "descriptive"
		};
		case "usd": return classifyScalar(result.usd, result.format);
		case "range_usd": return classifyRange(result);
		default: return classifyList(result);
	}
}
function isSummableEntry(entry) {
	return entry.price.basis === "per-run" && Number.isFinite(entry.price.minUsd) && Number.isFinite(entry.price.maxUsd) && entry.price.minUsd >= 0 && entry.price.minUsd <= entry.price.maxUsd;
}
/** Sum the per-run entries and return what was excluded from the bounds. */
function estimateApiNodeRunCost(entries) {
	let minUsd = 0;
	let maxUsd = 0;
	let pricedCount = 0;
	let approximate = false;
	const perUnit = [];
	const unpriced = [];
	for (const entry of entries) if (isSummableEntry(entry) && entry.price.basis === "per-run") {
		minUsd += entry.price.minUsd;
		maxUsd += entry.price.maxUsd;
		pricedCount++;
		approximate = approximate || entry.price.approximate;
	} else if (entry.price.basis === "per-unit") perUnit.push(entry);
	else unpriced.push(entry);
	if (!(Number.isFinite(minUsd) && Number.isFinite(maxUsd) && Number.isFinite(minUsd * 211) && Number.isFinite(maxUsd * 211))) {
		unpriced.push(...entries.filter(isSummableEntry));
		minUsd = 0;
		maxUsd = 0;
		pricedCount = 0;
	}
	const excluded = perUnit.length + unpriced.length;
	const coverage = excluded === 0 ? "complete" : pricedCount === 0 ? "none" : "partial";
	return {
		minUsd,
		maxUsd,
		minCredits: minUsd * 211,
		maxCredits: maxUsd * 211,
		pricedCount,
		perUnit,
		unpriced,
		coverage,
		isLowerBound: excluded > 0,
		approximate
	};
}
/**
* Evaluate one node's badge and report its per-run basis; an absent or
* uncompilable badge is `unpriced`, never free.
*/
async function evaluatePricingBasis(name, badge, context) {
	const rule = badge ? getCompiledRuleForNodeType(name, badge) : null;
	if (!rule?._compiled) return INVALID_PRICE;
	try {
		return classifyPricingResult(await rule._compiled.evaluate(context));
	} catch {
		return INVALID_PRICE;
	}
}
// src/composables/node/useNodePricing.ts
var getNodeConstructorData = (node) => node.constructor.nodeData;
var buildJsonataContext = (node, rule, widgetOverrides) => {
	const widgets = {};
	for (const dep of rule.depends_on.widgets) {
		const raw = widgetOverrides?.has(dep.name) ? widgetOverrides.get(dep.name) : node.widgets?.find((x) => x.name === dep.name)?.value;
		widgets[dep.name] = normalizeWidgetValue(raw, dep.type);
	}
	const inputs = {};
	for (const name of rule.depends_on.inputs) {
		const index = node.inputs.findIndex((x) => x.name === name);
		inputs[name] = { connected: index !== -1 && node.isInputConnected(index) };
	}
	const inputGroups = {};
	for (const groupName of rule.depends_on.input_groups) {
		const prefix = groupName + ".";
		inputGroups[groupName] = node.inputs.filter((inp, index) => inp.name.startsWith(prefix) && node.isInputConnected(index)).length;
	}
	return {
		widgets,
		inputs,
		inputGroups
	};
};
var safeValueForSig = (v) => {
	if (v === null || v === void 0) return "";
	if (typeof v === "string" || typeof v === "number" || typeof v === "boolean") return `${typeof v}:${String(v)}`;
	try {
		return `json:${JSON.stringify(v)}`;
	} catch {
		return `fallback:${String(v)}`;
	}
};
var buildSignature = (ctx, rule) => {
	const parts = [];
	for (const dep of rule.depends_on.widgets) parts.push(`w:${dep.name}=${safeValueForSig(ctx.widgets[dep.name])}`);
	for (const name of rule.depends_on.inputs) parts.push(`i:${name}=${ctx.inputs[name]?.connected ? "1" : "0"}`);
	for (const name of rule.depends_on.input_groups) parts.push(`g:${name}=${ctx.inputGroups[name] ?? 0}`);
	return parts.join("|");
};
var pricingTick = ref(0);
var nodeRevisions = /* @__PURE__ */ new Map();
/**
* Get or create a revision ref for a specific node.
* Each node has its own independent ref, so updates to one won't trigger others.
*/
var getNodeRevisionRef = (nodeId) => {
	let rev = nodeRevisions.get(nodeId);
	if (!rev) {
		rev = ref(0);
		nodeRevisions.set(nodeId, rev);
	}
	return rev;
};
var MAX_CACHED_SIGNATURES = 8;
var cache = /* @__PURE__ */ new WeakMap();
var inflight = /* @__PURE__ */ new WeakMap();
function nodeSigCache(node) {
	const existing = cache.get(node);
	if (existing) return existing;
	const next = /* @__PURE__ */ new Map();
	cache.set(node, next);
	return next;
}
function cacheLabel(node, sig, label) {
	const sigCache = nodeSigCache(node);
	sigCache.delete(sig);
	sigCache.set(sig, label);
	for (const oldest of sigCache.keys()) {
		if (sigCache.size <= MAX_CACHED_SIGNATURES) break;
		sigCache.delete(oldest);
	}
}
var scheduleEvaluation = (node, rule, ctx, sig) => {
	const running = inflight.get(node);
	if (running && running.sig === sig) return;
	if (!rule._compiled) return;
	const promise = Promise.resolve(rule._compiled.evaluate(ctx)).then((res) => {
		cacheLabel(node, sig, formatPricingResult(res));
	}).catch(() => {
		cacheLabel(node, sig, "");
	}).finally(() => {
		const cur = inflight.get(node);
		if (cur && cur.sig === sig) inflight.delete(node);
		if (LiteGraph.vueNodesMode) getNodeRevisionRef(node.id).value++;
		pricingTick.value++;
	});
	inflight.set(node, {
		sig,
		promise
	});
};
/**
* Get the pricing rule for a node from its nodeData.price_badge field.
*/
var getRuleForNode = (node) => {
	const nodeData = getNodeConstructorData(node);
	if (!nodeData?.api_node) return void 0;
	const nodeName = nodeData.name;
	const priceBadge = nodeData.price_badge;
	if (!priceBadge) return void 0;
	return getCompiledRuleForNodeType(nodeName, priceBadge) ?? void 0;
};
var getNodePriceBadge = (nodeType) => {
	return useNodeDefStore().nodeDefsByName[nodeType]?.price_badge;
};
var EMPTY_EVAL_CONTEXT = {
	widgets: {},
	inputs: {},
	inputGroups: {}
};
var UNRESOLVED_PRICE = {
	basis: "unpriced",
	reason: "ambiguous"
};
var isRunExcluded = (node) => node.mode === LGraphEventMode.NEVER || node.mode === LGraphEventMode.BYPASS;
var collectApiNodes = (graph, wrapper) => graph.nodes.flatMap((node) => {
	if (isRunExcluded(node)) return [];
	if (isSubgraphNode(node)) return collectApiNodes(node.subgraph, node);
	const nodeData = getNodeConstructorData(node);
	return nodeData?.api_node ? [{
		node,
		nodeData,
		wrapper
	}] : [];
});
var widgetInputSlot = (node, widgetName) => node.inputs.findIndex((input) => input.widget?.name === widgetName);
var isSlotPromoted = (wrapper, node, slot) => wrapper.inputs.some((input) => input.widgetId !== void 0 && (input._subgraphSlot?.linkIds ?? []).some((linkId) => {
	const link = wrapper.subgraph.getLink(linkId);
	return link?.target_id === node.id && link.target_slot === slot;
}));
var hasPromotedPricingWidget = ({ node, wrapper }, rule) => {
	if (!wrapper) return false;
	return rule.depends_on.widgets.some((dep) => {
		const slot = widgetInputSlot(node, dep.name);
		return slot !== -1 && isSlotPromoted(wrapper, node, slot);
	});
};
var hasLinkedPricingWidget = (node, rule) => rule.depends_on.widgets.some((dep) => {
	const slot = widgetInputSlot(node, dep.name);
	return slot !== -1 && node.isInputConnected(slot);
});
var costEntryFor = async (costNode) => {
	const { node, nodeData } = costNode;
	const badge = nodeData.price_badge;
	const rule = badge ? getCompiledRuleForNodeType(nodeData.name, badge) : null;
	const entry = {
		nodeType: nodeData.name,
		nodeId: node.id
	};
	if (rule && (hasPromotedPricingWidget(costNode, rule) || hasLinkedPricingWidget(node, rule))) return {
		...entry,
		price: UNRESOLVED_PRICE
	};
	const context = rule ? buildJsonataContext(node, rule) : EMPTY_EVAL_CONTEXT;
	return {
		...entry,
		price: await evaluatePricingBasis(nodeData.name, badge, context)
	};
};
/** What one run of this graph would charge for its api nodes, as a floor. */
var estimateGraphRunCost = async (graph) => estimateApiNodeRunCost(await Promise.all(collectApiNodes(graph).map(costEntryFor)));
var useNodePricing = () => {
	/**
	* Sync getter:
	* - returns cached label for the current node signature when available
	* - schedules async evaluation when needed
	* - remains non-fatal on errors (returns safe fallback '')
	*/
	const getNodeDisplayPrice = (node, widgetOverrides) => {
		pricingTick.value;
		if (!getNodeConstructorData(node)?.api_node) return "";
		const rule = getRuleForNode(node);
		if (!rule) return "";
		if (!rule._compiled) return "";
		const ctx = buildJsonataContext(node, rule, widgetOverrides);
		const sig = buildSignature(ctx, rule);
		const sigCache = cache.get(node);
		const hit = sigCache?.get(sig);
		if (hit !== void 0) return hit;
		scheduleEvaluation(node, rule, ctx, sig);
		return [...sigCache?.values() ?? []].at(-1) ?? "";
	};
	/**
	* Caller compatibility helper:
	* returns union of widget dependencies + input dependencies for a node type.
	*/
	const getRelevantWidgetNames = (nodeType) => {
		const priceBadge = getNodePriceBadge(nodeType);
		if (!priceBadge) return [];
		const dependsOn = priceBadge.depends_on;
		const widgetNames = dependsOn.widgets.map((w) => w.name);
		const out = [];
		for (const n of [
			...widgetNames,
			...dependsOn.inputs,
			...dependsOn.input_groups
		]) if (!out.includes(n)) out.push(n);
		return out;
	};
	/**
	* Check if a node type has dynamic pricing (depends on widgets, inputs, or input_groups).
	*/
	const hasDynamicPricing = (nodeType) => {
		const priceBadge = getNodePriceBadge(nodeType);
		if (!priceBadge) return false;
		const dependsOn = priceBadge.depends_on;
		return dependsOn.widgets.length > 0 || dependsOn.inputs.length > 0 || dependsOn.input_groups.length > 0;
	};
	/**
	* Get input_groups prefixes for a node type (for watching connection changes).
	*/
	const getInputGroupPrefixes = (nodeType) => {
		return getNodePriceBadge(nodeType)?.depends_on.input_groups ?? [];
	};
	/**
	* Get regular input names for a node type (for watching connection changes).
	*/
	const getInputNames = (nodeType) => {
		return getNodePriceBadge(nodeType)?.depends_on.inputs ?? [];
	};
	return {
		getNodeDisplayPrice,
		estimateGraphRunCost,
		getRelevantWidgetNames,
		hasDynamicPricing,
		getInputGroupPrefixes,
		getInputNames,
		getNodeRevisionRef,
		pricingRevision: readonly(pricingTick)
	};
};
// src/types/badgeData.ts
/** The display order shared by badge renderers. */
var CORE_PART_ORDER = [
	"id",
	"lifecycle",
	"source"
];
// src/systems/badgeSystem.ts
function badgeTextVisible(nodeDef, badgeMode) {
	return !(badgeMode === NodeBadgeMode.None || nodeDef?.isCoreNode && badgeMode === NodeBadgeMode.HideBuiltIn);
}
/** Projects a node's core and credits badge rows from their sources. */
function computeBadges(sources) {
	const { nodeId, nodeDef, badgeModes, colors, pricing } = sources;
	const corePartsByPart = {
		id: [badgeModes.id, `#${nodeId}`],
		lifecycle: [badgeModes.lifecycle, nodeDef?.lifecycleText ?? ""],
		source: [badgeModes.source, nodeDef?.sourceText ?? ""]
	};
	const rows = CORE_PART_ORDER.map((part) => [part, ...corePartsByPart[part]]).filter(([, mode, text]) => badgeTextVisible(nodeDef, mode) && text.length > 0).map(([part, , text]) => ({
		kind: "core",
		part,
		text,
		fgColor: colors.fgColor,
		bgColor: colors.bgColor
	}));
	const creditsText = computeCreditsText(pricing);
	if (creditsText) rows.push({
		kind: "credits",
		text: creditsText,
		fgColor: colors.fgColor,
		bgColor: colors.creditsBgColor
	});
	return rows;
}
function computeCreditsText(pricing) {
	switch (pricing.kind) {
		case "none": return "";
		case "api-node": return pricing.label;
		case "subgraph":
			if (pricing.apiNodeCount > 1) return t("nodeBadge.partnerNodesCount", { count: pricing.apiNodeCount });
			return pricing.apiNodeCount === 1 ? pricing.singleLabel : "";
	}
}
var CREDITS_BASE_BG_COLOR = "#8D6932";
/**
* Reads the pricing-relevant store state so the calling computed re-runs
* when a price revision, priced widget value, or priced input connection
* changes.
*/
function touchPricingSources(graphId, node) {
	const pricing = useNodePricing();
	const nodeId = node.id;
	pricing.getNodeRevisionRef(nodeId).value;
	if (!node.type || !pricing.hasDynamicPricing(node.type)) return;
	const widgetStore = useWidgetValueStore();
	for (const name of pricing.getRelevantWidgetNames(node.type)) widgetStore.getWidget(widgetId(graphId, nodeId, name))?.value;
	const linkStore = useLinkStore();
	const inputNames = pricing.getInputNames(node.type);
	const groupPrefixes = pricing.getInputGroupPrefixes(node.type);
	const graph = node.graph;
	const graphScope = graph ? graphScopeOf(graph) : void 0;
	node.inputs.forEach((input, index) => {
		if ((input.name && inputNames.includes(input.name) || groupPrefixes.some((prefix) => input.name.startsWith(prefix + "."))) && graphScope) linkStore.isInputSlotConnected(graphScope, nodeId, index);
	});
}
/** Promoted widget values on the wrapper override the inner node's own. */
function collectPromotedOverrides(wrapper, innerNode) {
	const overrides = /* @__PURE__ */ new Map();
	for (const input of wrapper.inputs) {
		if (!input.widgetId) continue;
		for (const linkId of input._subgraphSlot?.linkIds ?? []) {
			const link = wrapper.subgraph.getLink(linkId);
			if (link?.target_id !== innerNode.id) continue;
			const widgetName = innerNode.inputs[link.target_slot]?.widget?.name;
			if (!widgetName) continue;
			overrides.set(widgetName, useWidgetValueStore().getWidget(input.widgetId)?.value);
		}
	}
	return overrides;
}
/**
* Aggregates the inner api nodes' credits for a wrapper, tracking their
* pricing revisions so inner price changes recompute the wrapper.
*/
function gatherSubgraphCredits(wrapper) {
	const pricing = useNodePricing();
	const apiLeaves = mapUniqueNodes(wrapper.subgraph, (node) => !node.isSubgraphNode() && node.constructor.nodeData?.api_node ? node : void 0);
	for (const leaf of apiLeaves) {
		const graphId = leaf.graph?.rootGraph.id;
		if (graphId !== void 0) touchPricingSources(graphId, leaf);
	}
	if (apiLeaves.length !== 1) return {
		kind: "subgraph",
		apiNodeCount: apiLeaves.length,
		singleLabel: ""
	};
	const leaf = apiLeaves[0];
	return {
		kind: "subgraph",
		apiNodeCount: 1,
		singleLabel: pricing.getNodeDisplayPrice(leaf, collectPromotedOverrides(wrapper, leaf))
	};
}
function gatherPricing(node) {
	if (node.isSubgraphNode()) return gatherSubgraphCredits(node);
	if (!node.constructor.nodeData?.api_node) return { kind: "none" };
	const graphId = node.graph?.rootGraph.id;
	if (graphId !== void 0) touchPricingSources(graphId, node);
	return {
		kind: "api-node",
		label: useNodePricing().getNodeDisplayPrice(node)
	};
}
function gatherSources(node) {
	const settingStore = useSettingStore();
	const themeStore = useThemeStore();
	const palette = themeStore.activeTheme;
	const def = useNodeDefStore().fromLGraphNode(node);
	const showApiPricing = settingStore.get("Comfy.NodeBadge.ShowApiPricing");
	return {
		nodeId: node.id,
		nodeDef: def ? {
			isCoreNode: def.isCoreNode,
			lifecycleText: def.nodeLifeCycleBadgeText,
			sourceText: def.nodeSource.badgeText
		} : null,
		badgeModes: {
			id: settingStore.get("Comfy.NodeBadge.NodeIdBadgeMode"),
			lifecycle: settingStore.get("Comfy.NodeBadge.NodeLifeCycleBadgeMode"),
			source: settingStore.get("Comfy.NodeBadge.NodeSourceBadgeMode")
		},
		colors: {
			fgColor: palette.canvas.badgeForegroundColor,
			bgColor: palette.canvas.badgeBackgroundColor,
			creditsBgColor: themeStore.toNodeColor(CREDITS_BASE_BG_COLOR)
		},
		pricing: showApiPricing ? gatherPricing(node) : { kind: "none" }
	};
}
var badgeComputeds = /* @__PURE__ */ new WeakMap();
/**
* A node's derived badge rows, memoized per node instance and recomputed
* when a source changes. Entries die with their nodes; there is no
* registration or teardown.
*/
function nodeBadges(node) {
	let rows = badgeComputeds.get(node);
	if (!rows) {
		useSettingStore();
		useNodeDefStore();
		useThemeStore();
		useWidgetValueStore();
		useLinkStore();
		rows = computed(() => {
			return computeBadges(gatherSources(node));
		});
		badgeComputeds.set(node, rows);
	}
	return rows.value;
}
var creditsComputeds = /* @__PURE__ */ new WeakMap();
/**
* The credits rows of every unique non-wrapper node under a root graph,
* memoized per graph instance like {@link nodeBadges}.
*/
function graphCreditsBadges(rootGraph) {
	let entries = creditsComputeds.get(rootGraph);
	if (!entries) {
		entries = computed(() => mapUniqueNodes(rootGraph, (node) => {
			if (node.isSubgraphNode()) return;
			const priceRow = nodeBadges(node).find((row) => row.kind === "credits");
			if (!priceRow) return;
			return {
				nodeId: node.id,
				price: priceRow.text,
				title: node.title
			};
		}));
		creditsComputeds.set(rootGraph, entries);
	}
	return entries.value;
}
/** Installs {@link nodeBadges} as the legacy canvas's badge row source. */
function installNodeBadges() {
	return registerBadgeRowsProvider(nodeBadges);
}
// src/platform/billing/subscription/composables/useFreeTierQuota.ts
var useFreeTierQuotaStore = defineStore("freeTierQuota", () => {
	const remoteConfigStore = useRemoteConfigStore();
	const available = ref(0);
	const maxAvailable = ref(0);
	watch(() => remoteConfigStore.config.free_tier_balance?.remaining, (val) => available.value = val ?? 0, { immediate: true });
	watch(() => remoteConfigStore.config.free_tier_balance?.allowance, (val) => maxAvailable.value = val ?? 0, { immediate: true });
	const quotaEnabled = computed(() => false);
	const hasInvalidNodes = computed(() => {
		const app = useApp();
		return app.isGraphReady && graphCreditsBadges(app.rootGraph).length > 0;
	});
	const freeTierExecutionPermitted = computed(() => !hasInvalidNodes.value && quotaEnabled.value && available.value > 0);
	function trackRun() {
		if (available.value > 0) available.value--;
	}
	return {
		available,
		freeTierExecutionPermitted,
		hasInvalidNodes,
		maxAvailable,
		quotaEnabled,
		trackRun
	};
});
/** Free Cloud runs left this session, seeded from remote config and decremented per run. */
function useFreeTierQuota() {
	const store = useFreeTierQuotaStore();
	const { available, freeTierExecutionPermitted, hasInvalidNodes, maxAvailable, quotaEnabled } = storeToRefs(store);
	return {
		available,
		freeTierExecutionPermitted,
		hasInvalidNodes,
		maxAvailable,
		quotaEnabled,
		trackRun: store.trackRun
	};
}
// src/platform/billing/composables/useBillingRouting.ts
function useBillingRouting() {
	const workspaceStore = useWorkspaceIdentity();
	const shouldUseUnifiedPricing = computed(() => {
		return false;
	});
	const type = computed(() => {
		if (!workspaceStore.activeWorkspace?.type) return "unknown";
		return "workspace";
	});
	return {
		type,
		shouldUseWorkspaceBilling: computed(() => type.value === "workspace"),
		shouldUseUnifiedPricing
	};
}
// packages/account-core/src/core/billing/billingContracts.ts
/** Whether a failure carries the server code a command names. */
function matchesServerCode(failure, code) {
	return failure.serverCode === code;
}
/** Server codes for a purchase the server refuses for now; its `serverMessage` is the copy to show. */
var PURCHASE_REFUSAL_SERVER_CODES = ["TOPUP_RATE_LIMITED", "TOPUP_PURCHASES_PAUSED"];
/**
* The one widening back to `string`, for a host storing the code beside the
* codes it already keeps. Rendering it is still a contract violation.
*/
function unwrapServerCode(code) {
	return code;
}
// packages/account-core/src/core/billing/transportExchange.ts
var DEFAULT_BILLING_TIMEOUT_MS = 3e4;
function startRequestBudget(callerSignal, timeoutMs) {
	const controller = new AbortController();
	const abort = () => controller.abort();
	if (callerSignal?.aborted === true) controller.abort();
	else callerSignal?.addEventListener("abort", abort, { once: true });
	const timeout = setTimeout(abort, timeoutMs);
	return {
		signal: controller.signal,
		close: () => {
			clearTimeout(timeout);
			callerSignal?.removeEventListener("abort", abort);
		}
	};
}
async function exchangeBillingRequest(request, exchange) {
	const { fetchImpl, url, signal, headers, credentials } = exchange;
	let response;
	try {
		response = await fetchImpl(url, {
			method: request.method,
			headers: {
				"Content-Type": "application/json",
				...request.idempotencyKey === void 0 ? {} : { "Idempotency-Key": request.idempotencyKey },
				...headers
			},
			...request.method === "GET" || request.body === void 0 ? {} : { body: JSON.stringify(request.body) },
			...credentials === void 0 ? {} : { credentials },
			signal
		});
	} catch {
		return {
			status: "error",
			code: "REQUEST_FAILED"
		};
	}
	return shapeResponse(response, signal);
}
async function shapeResponse(response, signal) {
	const header = (name) => response.headers.get(name);
	try {
		return {
			status: "ok",
			value: {
				httpStatus: response.status,
				body: await readBody(response),
				header
			}
		};
	} catch {
		if (signal.aborted) return {
			status: "error",
			code: "REQUEST_FAILED"
		};
		return {
			status: "ok",
			value: {
				httpStatus: response.status,
				body: void 0,
				header
			}
		};
	}
}
/** A body that is absent, empty, or not JSON reaches callers as undefined. */
async function readBody(response) {
	const text = await response.text();
	if (text === "") return void 0;
	try {
		return JSON.parse(text);
	} catch {
		return;
	}
}
// packages/account-core/src/core/billing/transport.ts
function codeForSessionFailure(code) {
	if (code === "ACCESS_DENIED" || code === "SSO_REQUIRED") return "ACCESS_DENIED";
	if (code === "WORKSPACE_NOT_FOUND") return "NOT_FOUND";
	if (code === "NOT_AUTHENTICATED" || code === "INVALID_FIREBASE_TOKEN") return "NOT_AUTHENTICATED";
	return "REQUEST_FAILED";
}
function billingFailureForSession(failure) {
	return {
		status: "error",
		code: codeForSessionFailure(failure.code),
		...failure.httpStatus === void 0 ? {} : { httpStatus: failure.httpStatus }
	};
}
function createSessionBillingTransport(options) {
	const { session, resolveUrl, workspaceId, fetchImpl = fetch, defaultTimeoutMs = DEFAULT_BILLING_TIMEOUT_MS } = options;
	/**
	* The identity and workspace a response is allowed to be attributed to.
	* A snapshot still minting or not yet settled is no evidence of a change,
	* so only a delivered sign-out or a different uid or workspace supersedes.
	*/
	const superseded = (uid, workspace) => {
		const snapshot = session.getSnapshot();
		if (snapshot.phase === "signed-out") return true;
		if (snapshot.user !== null && snapshot.user.uid !== uid) return true;
		return snapshot.session !== void 0 && snapshot.session.workspace.id !== workspace;
	};
	async function ensureBillingSession(mintOptions) {
		const minted = await session.ensureFresh(void 0, {
			...mintOptions,
			preserveCredentialOnTransientFailure: true
		});
		if (minted === void 0) return {
			status: "error",
			code: "NOT_AUTHENTICATED"
		};
		if (minted.status === "error") return billingFailureForSession(minted);
		return {
			status: "ok",
			value: minted.session
		};
	}
	function send(request, token, signal) {
		return exchangeBillingRequest(request, {
			fetchImpl,
			url: resolveUrl(request.route),
			signal,
			headers: { Authorization: `Bearer ${token}` }
		});
	}
	async function retryUnauthorized(request, response, mintOptions, expectedUid, expectedWorkspace) {
		if (response.httpStatus !== 401) return {
			status: "ok",
			value: response
		};
		if (!(request.method === "GET" || request.idempotencyKey !== void 0)) return {
			status: "ok",
			value: {
				...response,
				authenticationRetrySkipped: true
			}
		};
		const reminted = await session.remint(void 0, mintOptions);
		if (reminted?.status !== "ok") return {
			status: "ok",
			value: response
		};
		if (reminted.session.uid !== expectedUid || reminted.session.workspace.id !== expectedWorkspace) return {
			status: "error",
			code: "SUPERSEDED"
		};
		return send(request, reminted.session.token, mintOptions.signal);
	}
	return async function transport(request) {
		const timeoutMs = request.timeoutMs ?? defaultTimeoutMs;
		const budget = startRequestBudget(request.signal, timeoutMs);
		const target = workspaceId?.();
		const mintOptions = {
			signal: budget.signal,
			timeoutMs,
			...target === void 0 ? {} : { workspaceId: target }
		};
		try {
			const minted = await ensureBillingSession(mintOptions);
			if (minted.status === "error") return minted;
			const { uid } = minted.value;
			const workspace = minted.value.workspace.id;
			const firstAttempt = await send(request, minted.value.token, budget.signal);
			if (firstAttempt.status === "error") return firstAttempt;
			const finalAttempt = await retryUnauthorized(request, firstAttempt.value, mintOptions, uid, workspace);
			if (finalAttempt.status === "error") return finalAttempt;
			if (superseded(uid, workspace)) return {
				status: "error",
				code: "SUPERSEDED"
			};
			return finalAttempt;
		} catch {
			return {
				status: "error",
				code: "REQUEST_FAILED"
			};
		} finally {
			budget.close();
		}
	};
}
// packages/account-core/src/core/billing/billingScope.ts
function sameBillingScope(a, b) {
	return a.userId === b.userId && a.workspaceId === b.workspaceId && a.role === b.role;
}
/** The scope a workspace session client is currently minted for. */
function sessionBillingScopeSource(session) {
	return {
		getScope: () => readSessionScope(session),
		subscribe: (listener) => session.subscribe(listener)
	};
}
function createBillingScopeTracker(source, onChange) {
	let scope = source.getScope();
	let generation = 0;
	return {
		capture: () => scope === void 0 ? void 0 : {
			scope,
			generation
		},
		isCurrent: (context) => context.generation === generation && scope !== void 0 && sameBillingScope(context.scope, scope),
		dispose: source.subscribe(() => {
			const next = source.getScope();
			if (scope === void 0 && next === void 0 || scope !== void 0 && next !== void 0 && sameBillingScope(scope, next)) return;
			scope = next;
			generation++;
			onChange();
		})
	};
}
function readSessionScope(session) {
	const state = session.getSnapshot();
	if (state.user === null || state.session === void 0) return void 0;
	return {
		userId: state.user.uid,
		workspaceId: state.session.workspace.id,
		role: state.session.role
	};
}
// packages/account-core/src/core/billing/billingErrorBody.ts
/**
* The `code` of a generated `ErrorResponse` body, or nothing. This decode is
* the only place a `BillingServerCode` is minted, and the brand it carries is
* erased at runtime.
*/
function readBillingErrorCode(body) {
	const parsed = zErrorResponse.safeParse(body);
	return parsed.success ? parsed.data.code : void 0;
}
/**
* The `message` of a generated `ErrorResponse` body, or nothing when the body
* is not that contract or the message is blank.
*/
function readBillingErrorMessage(body) {
	const parsed = zErrorResponse.safeParse(body);
	if (!parsed.success) return void 0;
	const message = parsed.data.message.trim();
	return message === "" ? void 0 : message;
}
function readBillingErrorDetails(body) {
	const parsed = zErrorResponse.safeParse(body);
	return parsed.success ? parsed.data.details : void 0;
}
// packages/account-core/src/core/billing/capabilityDenials.ts
/**
* Why a capability resolved false, decoded from the capabilities read.
*
* The server's contract runs one way only, and every reader here depends on
* it: a reason is present only alongside `capabilities.<key> === false`, so
* presence implies refusal — but absence implies nothing at all. A capability
* with no reason may be granted, may be refused by a billing-api that predates
* the field, or may be refused for a reason the server declined to forward.
* `capabilities` stays the only authority for what a client may offer; these
* keys only ever choose the wording for a refusal already decided there.
*/
var KNOWN_REASONS = {
	not_a_member: true,
	not_workspace_owner: true,
	tier_not_self_serve: true,
	subscription_not_started: true,
	subscription_change_in_progress: true,
	subscription_status_unrecognized: true,
	not_original_owner: true,
	creator_only_provisioning: true,
	payment_past_due: true,
	topup_purchases_paused: true,
	free_plan: true,
	no_subscription: true,
	subscription_ended: true,
	billing_operation_in_progress: true,
	billing_operation_parked: true,
	cancellation_scheduled: true,
	cancellation_not_scheduled: true,
	workspace_sso_attached: true,
	personal_workspace: true,
	plan_not_ended: true,
	membership_managed_by_directory: true,
	personal_workspace_creator: true,
	workspace_creator: true,
	workspace_owner: true,
	only_owner: true,
	billing_state_unknown: true,
	free_tier_exhausted: true,
	invite_capacity_reached: true,
	manual_block: true,
	no_funds: true,
	no_revertible_scheduled_change: true,
	no_upgrade_available: true,
	partner_governance_not_entitled: true,
	plan_ending: true,
	plan_not_enterprise: true,
	project_cap_exceeded: true,
	rollout_disabled: true,
	sales_managed: true,
	sales_managed_plan: true,
	subscription_inactive: true,
	usage_attribution_unavailable: true,
	user_cap_exceeded: true,
	workspace_cap_exceeded: true
};
/**
* Deliberately lenient: values are read as plain strings and narrowed here,
* never as a generated enum. A strict enum parse would make the entire
* capabilities read malformed the first time the server names a policy branch
* this client predates — turning a copy detail into a total loss of the
* capability set, which is the one part of the response that gates UI.
*
* This mirrors what the ingest service already does on its own side, where an
* unrecognized reason is dropped rather than forwarded.
*/
var DeniedReasonsSchema = record(string(), string()).optional();
function decodeCapabilityDenials(raw) {
	const parsed = DeniedReasonsSchema.safeParse(raw);
	if (!parsed.success || parsed.data === void 0) return {};
	const denials = {};
	for (const [capability, reason] of Object.entries(parsed.data)) denials[capability] = Object.hasOwn(KNOWN_REASONS, reason) ? reason : "unspecified";
	return denials;
}
// packages/account-core/src/core/billing/httpStatus.ts
function codeForHttpStatus(response) {
	const status = response.httpStatus;
	if (status === 401 && response.authenticationRetrySkipped) return "REQUEST_FAILED";
	if (status === 401 && response.authenticationNotRenewable) return "NOT_AUTHENTICATED";
	if (status === 401 || status === 403) return "ACCESS_DENIED";
	if (status === 404) return "NOT_FOUND";
	if (status === 409) return "CONFLICT";
	return "REQUEST_FAILED";
}
// packages/account-core/src/core/billing/sharedRead.ts
/**
* An abandoned wait is transient, the same bucket the transport reports an
* abort under: the caller stopped waiting, which says nothing about whether
* the read would have succeeded.
*/
var ABANDONED = {
	status: "error",
	code: "REQUEST_FAILED"
};
function matchesScopedRead(read, context) {
	return read !== void 0 && read.context.generation === context.generation && sameBillingScope(read.context.scope, context.scope);
}
function readRetryAfterSeconds(response) {
	const value = response.header("Retry-After")?.trim();
	return value && /^\d+$/.test(value) ? Number(value) : void 0;
}
async function readValidatedBillingResponse(transport, request, parse) {
	const response = await transport(request);
	if (response.status === "error") return response;
	const { httpStatus, body } = response.value;
	if (httpStatus < 200 || httpStatus >= 300) {
		const serverCode = readBillingErrorCode(body);
		const serverMessage = readBillingErrorMessage(body);
		const details = readBillingErrorDetails(body);
		const retryAfterSeconds = readRetryAfterSeconds(response.value);
		return {
			status: "error",
			code: codeForHttpStatus(response.value),
			httpStatus,
			...serverCode === void 0 ? {} : { serverCode },
			...serverMessage === void 0 ? {} : { serverMessage },
			...details === void 0 ? {} : { details },
			...retryAfterSeconds === void 0 ? {} : { retryAfterSeconds }
		};
	}
	const parsed = parse(body);
	if (!parsed.success) return {
		status: "error",
		code: "MALFORMED_RESPONSE",
		httpStatus
	};
	return {
		status: "ok",
		value: {
			data: parsed.data,
			body,
			httpStatus
		}
	};
}
function releaseOnAbort(shared, signal) {
	if (signal === void 0) return shared.catch(() => ABANDONED);
	if (signal.aborted) {
		shared.catch(() => {});
		return Promise.resolve(ABANDONED);
	}
	return new Promise((resolve) => {
		const onAbort = () => resolve(ABANDONED);
		signal.addEventListener("abort", onAbort, { once: true });
		shared.then((value) => {
			signal.removeEventListener("abort", onAbort);
			resolve(value);
		}, () => {
			signal.removeEventListener("abort", onAbort);
			resolve(ABANDONED);
		});
	});
}
// packages/account-core/src/core/billing/scopedReader.ts
function publishAsRead(value) {
	return value;
}
function createScopedReader(definition) {
	const { transport, scopeSource, route, parse, project, timeoutMs, cached, publish = publishAsRead } = definition;
	const resolveRoute = typeof route === "string" ? () => route : route;
	let snapshot;
	let inFlight;
	const lifetime = { disposed: false };
	const scopeTracker = createBillingScopeTracker(scopeSource, () => {
		snapshot = void 0;
		inFlight = void 0;
	});
	async function request(scope, options, resolvedRoute) {
		const budget = timeoutMs?.(options);
		const billingRequest = {
			method: "GET",
			route: resolvedRoute,
			...budget === void 0 ? {} : { timeoutMs: budget }
		};
		const response = await readValidatedBillingResponse(transport, billingRequest, parse);
		if (response.status === "error") return response;
		return project(response.value, scope);
	}
	function publishSettled(value, fenced) {
		const published = publish(value, fenced);
		if (published !== void 0) snapshot = published;
		return {
			status: "ok",
			value: published ?? value
		};
	}
	async function settle(context, pending, options, resolvedRoute) {
		const result = await request(context.scope, options, resolvedRoute);
		if (lifetime.disposed || !scopeTracker.isCurrent(context)) return {
			status: "error",
			code: "SUPERSEDED"
		};
		if (result.status !== "ok") {
			if (result.code === "ACCESS_DENIED" && !pending.fenced) snapshot = void 0;
			return result;
		}
		return publishSettled(result.value, pending.fenced);
	}
	async function read(options) {
		if (lifetime.disposed) return {
			status: "error",
			code: "SUPERSEDED"
		};
		const context = scopeTracker.capture();
		if (context === void 0) return {
			status: "error",
			code: "NOT_AUTHENTICATED"
		};
		const served = cached?.(snapshot, context.scope, options);
		if (served !== void 0) return {
			status: "ok",
			value: served
		};
		const resolvedRoute = resolveRoute(options);
		if (matchesScopedRead(inFlight, context) && inFlight.route === resolvedRoute) return releaseOnAbort(inFlight.promise, options?.signal);
		const pending = { fenced: false };
		const attempt = {
			context,
			route: resolvedRoute,
			promise: settle(context, pending, options, resolvedRoute),
			pending
		};
		inFlight = attempt;
		const release = () => {
			if (inFlight === attempt) inFlight = void 0;
		};
		attempt.promise.then(release, release);
		return releaseOnAbort(attempt.promise, options?.signal);
	}
	return {
		read,
		getSnapshot: () => snapshot,
		setSnapshot: (next) => {
			snapshot = next;
		},
		fenceInFlight: (fenceOptions) => {
			if (inFlight === void 0) return;
			inFlight.pending.fenced = true;
			if (fenceOptions?.detach === true) inFlight = void 0;
		},
		dispose: () => {
			lifetime.disposed = true;
			snapshot = void 0;
			inFlight = void 0;
			scopeTracker.dispose();
		}
	};
}
// packages/account-core/src/core/billing/wireCents.ts
/**
* The generated schemas coerce every int64 to a `bigint`, which no caller can
* add to a price or hand to a currency formatter, while the generated *type*
* for the same field is a `number`. Billing amounts and credit counts sit well
* inside the JavaScript-safe range, so they are read as safe integers.
*/
var wireCents = number().int().safe();
// packages/account-core/src/core/billing/capabilities.ts
/**
* The capabilities read: a server-authoritative answer to "what may this actor
* be offered for this workspace", cached per scope.
*
* The SDK never derives a capability. It decodes what the server resolved and
* caches it under the scope it was resolved for, so no entitlement rule is
* reimplemented here and none can drift from the backend's.
*
* Freshness is pull-based on purpose: a snapshot carries the instant it stops
* being fresh, and a caller learns it is stale by asking. The production
* composable's timer, its visibility gating, and its retry backoff are all
* push concerns that need a document and a scheduler, so they belong to the
* view package that has both — not to a framework-free core.
*/
var CAPABILITIES_ROUTE = "/billing/capabilities";
/** Production's own budget for this read (`workspaceApi.getBillingCapabilities`). */
var CAPABILITIES_TIMEOUT_MS = 1e4;
/**
* A remaining lifetime below the floor means the client clock disagrees with
* the server's, so `expires_at` cannot pace anything and the fixed interval is
* used instead. The ceiling bounds the opposite skew, where a lagging clock
* reads `expires_at` as far in the future. Both bounds, and the fallback, are
* the production composable's.
*/
var MIN_FRESH_MS = 5e3;
var MAX_FRESH_MS = 36e5;
var FALLBACK_FRESH_MS = 6e4;
/**
* The generated contract minus `denied_reasons`, which is decoded separately
* and leniently. `revision` is read as a number rather than the generated
* bigint: the server bounds it to the JavaScript-safe range precisely so
* clients can compare it as one.
*/
var CapabilitiesBodySchema = object({
	auto_top_up_enabled: zBillingCapabilitiesResponse.shape.auto_top_up_enabled.optional(),
	auto_top_up_member_view: zAutoTopUpMemberView.extend({
		target_credits: wireCents.nullable(),
		threshold_credits: wireCents.nullable()
	}).optional().catch(void 0),
	auto_top_up_setup: zBillingCapabilitiesResponse.shape.auto_top_up_setup,
	billing_notice_audience: zBillingCapabilitiesResponse.shape.billing_notice_audience,
	billing_web_checkout_ui: zBillingCapabilitiesResponse.shape.billing_web_checkout_ui.optional().catch(void 0),
	billing_web_topup_hosted_methods: zBillingCapabilitiesResponse.shape.billing_web_topup_hosted_methods.optional().catch(void 0),
	cancel_takes_effect_immediately: zBillingCapabilitiesResponse.shape.cancel_takes_effect_immediately,
	capabilities: zBillingCapabilities,
	ending_notice_starts_at: zBillingCapabilitiesResponse.shape.ending_notice_starts_at,
	expires_at: string(),
	has_parked_billing_operation: zBillingCapabilitiesResponse.shape.has_parked_billing_operation,
	payment_recovery_available: zBillingCapabilitiesResponse.shape.payment_recovery_available,
	plan_kind: zBillingCapabilitiesResponse.shape.plan_kind,
	resolved_for: zBillingCapabilityScope,
	revision: number(),
	rollout_defaults_applied: zBillingCapabilityRolloutDefaults
});
function freshUntilFrom(expiresAt, now) {
	const remaining = Date.parse(expiresAt) - now;
	if (remaining >= MIN_FRESH_MS) return now + Math.min(remaining, MAX_FRESH_MS);
	return now + FALLBACK_FRESH_MS;
}
function freshSnapshot(snapshot, scope, forceRefresh, now) {
	if (forceRefresh || snapshot === void 0) return void 0;
	if (!sameBillingScope(snapshot.scope, scope)) return void 0;
	return snapshot.freshUntil > now ? snapshot : void 0;
}
function snapshotAfterInvalidation(snapshot, invalidated) {
	return invalidated ? {
		...snapshot,
		freshUntil: 0
	} : snapshot;
}
function createCapabilitiesReader(options) {
	const { transport, scopeSource, now = Date.now } = options;
	function projectCapabilities(response, scope) {
		const { data, body, httpStatus } = response;
		if (data.resolved_for.workspace_id !== scope.workspaceId) return {
			status: "error",
			code: "REQUEST_FAILED",
			httpStatus
		};
		const denials = decodeCapabilityDenials(body.denied_reasons);
		return {
			status: "ok",
			value: {
				autoTopUpEnabled: data.auto_top_up_enabled,
				autoTopUpMemberView: data.auto_top_up_member_view,
				autoTopUpSetup: data.auto_top_up_setup,
				billingNoticeAudience: data.billing_notice_audience,
				billingWebCheckoutUi: data.billing_web_checkout_ui,
				billingWebTopupHostedMethods: data.billing_web_topup_hosted_methods,
				cancelTakesEffectImmediately: data.cancel_takes_effect_immediately,
				capabilities: data.capabilities,
				denials,
				endingNoticeStartsAt: data.ending_notice_starts_at,
				hasParkedBillingOperation: data.has_parked_billing_operation,
				paymentRecoveryAvailable: data.payment_recovery_available,
				planKind: data.plan_kind,
				rolloutDefaultsApplied: data.rollout_defaults_applied,
				revision: data.revision,
				scope,
				freshUntil: freshUntilFrom(data.expires_at, now())
			}
		};
	}
	const reader = createScopedReader({
		transport,
		scopeSource,
		route: CAPABILITIES_ROUTE,
		parse: (body) => CapabilitiesBodySchema.safeParse(body),
		timeoutMs: () => CAPABILITIES_TIMEOUT_MS,
		cached: (snapshot, scope, readOptions) => freshSnapshot(snapshot, scope, readOptions?.forceRefresh === true, now()),
		project: projectCapabilities,
		publish: snapshotAfterInvalidation
	});
	return {
		read: reader.read,
		getSnapshot: reader.getSnapshot,
		invalidate: (revision) => {
			reader.fenceInFlight();
			const snapshot = reader.getSnapshot();
			if (snapshot === void 0) return;
			if (revision !== void 0 && snapshot.revision === revision) return;
			reader.setSnapshot({
				...snapshot,
				freshUntil: 0
			});
		},
		dispose: reader.dispose
	};
}
// packages/account-core/src/core/billing/credits.ts
/**
* The credits read: a workspace's balance, cached per scope.
*
* Balances are reported in micros and kept that way. Converting to a display
* unit here would bake one currency's minor-unit assumption into the core and
* lose precision before the host ever sees the number; formatting belongs to
* the view layer, which has the locale.
*/
var CREDITS_ROUTE = "/billing/balance";
var BillingBalanceSchema = zBillingBalanceResponse.extend({ suggested_topup_amount_cents: wireCents.nullish() });
function createCreditsReader(options) {
	const { transport, scopeSource, now = Date.now } = options;
	const reader = createScopedReader({
		transport,
		scopeSource,
		route: CREDITS_ROUTE,
		parse: (body) => BillingBalanceSchema.safeParse(body),
		project: ({ data }, scope) => ({
			status: "ok",
			value: {
				balance: data,
				scope,
				readAt: now()
			}
		}),
		publish: (value, fenced) => fenced ? void 0 : value
	});
	return {
		read: (readOptions) => {
			if (readOptions?.fresh === true) reader.fenceInFlight({ detach: true });
			return reader.read(readOptions);
		},
		getSnapshot: reader.getSnapshot,
		dispose: reader.dispose
	};
}
// packages/account-core/src/core/billing/events.ts
/**
* The billing events read: one page of the workspace's history feed, the
* charges, credits and adjustments behind the usage log.
*
* It is the only billing read whose request varies per call, so the page it
* asks for is part of what identifies the read: two callers on different
* pages each get their own answer rather than sharing the first one's. The
* snapshot reports the page the server says it served, not the one that was
* asked for, because the endpoint clamps a page past the end.
*/
var BILLING_EVENTS_ROUTE = "/billing/events";
/** Stable key order, so the same page asked for twice is the same request. */
function billingEventsRoute(options) {
	const query = new URLSearchParams();
	if (options?.page !== void 0) query.set("page", String(options.page));
	if (options?.limit !== void 0) query.set("limit", String(options.limit));
	const search = query.toString();
	return search === "" ? BILLING_EVENTS_ROUTE : `${BILLING_EVENTS_ROUTE}?${search}`;
}
function createBillingEventsReader(options) {
	const { transport, scopeSource, now = Date.now } = options;
	const reader = createScopedReader({
		transport,
		scopeSource,
		route: billingEventsRoute,
		parse: (body) => zGetBillingEventsResponse.safeParse(body),
		project: ({ data }, scope) => ({
			status: "ok",
			value: {
				...data,
				scope,
				readAt: now()
			}
		})
	});
	return {
		read: reader.read,
		getSnapshot: reader.getSnapshot,
		dispose: reader.dispose
	};
}
// packages/account-core/src/core/billing/plans.ts
/**
* The plans read: the catalog a workspace may subscribe to, cached per scope.
*
* Availability, seat costs, and the credit-stop ladder are all resolved by the
* server for the actor that asked, so the response is cached under the scope it
* was resolved for and no plan is filtered, ranked, or priced here.
*/
var PLANS_ROUTE = "/billing/plans";
var CompatiblePlanSchema = looseObject({ feature_items: array(unknown()).transform((items) => items.filter((item) => zPlanFeatureItem.safeParse(item).success)).optional() });
var RecognizedPaymentRecoverySchema = unknown().transform((recovery) => zSubscriptionPaymentRecovery.safeParse(recovery).success ? recovery : void 0).optional();
var BillingPlansBodySchema = looseObject({
	plans: array(CompatiblePlanSchema),
	subscription_payment_recovery: RecognizedPaymentRecoverySchema
}).pipe(zGetBillingPlansResponse);
function createPlansReader(options) {
	const { transport, scopeSource, now = Date.now } = options;
	const reader = createScopedReader({
		transport,
		scopeSource,
		route: PLANS_ROUTE,
		parse: (body) => BillingPlansBodySchema.safeParse(body),
		timeoutMs: (readOptions) => readOptions?.timeoutMs,
		project: ({ data }, scope) => ({
			status: "ok",
			value: {
				scope,
				data,
				readAt: now()
			}
		})
	});
	return {
		read: reader.read,
		getSnapshot: reader.getSnapshot,
		dispose: reader.dispose
	};
}
// packages/account-core/src/core/billing/paymentMethods.ts
/**
* The saved payment methods read: the cards a workspace can charge, cached per
* scope.
*
* Card details never reach this core beyond what the server already publishes —
* brand, last four digits, and which one is the default — so nothing here has
* to be redacted before a host renders it.
*/
var PAYMENT_METHODS_ROUTE = "/billing/payment-methods";
function createPaymentMethodsReader(options) {
	const { transport, scopeSource, now = Date.now } = options;
	const reader = createScopedReader({
		transport,
		scopeSource,
		route: PAYMENT_METHODS_ROUTE,
		parse: (body) => zListSavedPaymentMethodsResponse.safeParse(body),
		timeoutMs: (readOptions) => readOptions?.timeoutMs,
		project: ({ data }, scope) => ({
			status: "ok",
			value: {
				scope,
				methods: data,
				readAt: now()
			}
		}),
		publish: (value, fenced) => fenced ? void 0 : value
	});
	return {
		read: reader.read,
		getSnapshot: reader.getSnapshot,
		invalidate: () => {
			reader.setSnapshot(void 0);
			reader.fenceInFlight({ detach: true });
		},
		dispose: reader.dispose
	};
}
// packages/account-core/src/core/billing/status.ts
var BILLING_STATUS_ROUTE = "/billing/status";
var BillingStatusBodySchema = zBillingStatusResponse.extend({
	ended_at: zBillingStatusResponse.shape.ended_at.optional(),
	next_charge: zBillingStatusResponse.shape.next_charge.optional()
});
function withoutUnsupportedTier(body) {
	if (typeof body !== "object" || body === null) return body;
	if (!("subscription_tier" in body)) return body;
	const { subscription_tier: tier, ...rest } = body;
	return typeof tier === "string" && !zSubscriptionTier.safeParse(tier).success ? rest : body;
}
function createBillingStatusReader(options) {
	const { transport, scopeSource, now = Date.now } = options;
	const reader = createScopedReader({
		transport,
		scopeSource,
		route: BILLING_STATUS_ROUTE,
		parse: (body) => BillingStatusBodySchema.safeParse(withoutUnsupportedTier(body)),
		project: ({ data }, scope) => ({
			status: "ok",
			value: {
				status: data,
				scope,
				readAt: now()
			}
		}),
		publish: (value, fenced) => fenced ? void 0 : value
	});
	return {
		read: (readOptions) => {
			if (readOptions?.fresh === true) reader.fenceInFlight({ detach: true });
			return reader.read(readOptions);
		},
		getSnapshot: reader.getSnapshot,
		dispose: reader.dispose
	};
}
// packages/account-core/src/core/billing/subscriptionDiscount.ts
var SubscriptionDiscountSchema = zSubscriptionDiscount.extend({
	amount_off_cents: wireCents.optional(),
	duration_in_months: wireCents.optional()
});
// packages/account-core/src/core/billing/operationState.ts
/**
* One billing operation as the SDK sees it: a discriminated union over the
* lifecycle a `billing_op_id` moves through, and the pure transition that
* advances it. The identity is fixed at adoption and survives every
* presentation change, so switching a checkout from the embedded challenge
* to the hosted page (or back) is a transition on the same operation, never
* a replacement one.
*
* The transition consumes the generated `BillingOpStatusResponse`. It reads
* the coded `decline_reason` and `recovery_action` and never `error_message`,
* so no server or payment-provider text can reach a consumer through this
* state.
*/
var ChargeBreakdownSchema = zBillingOpChargeBreakdown.extend({
	amount_charged_cents: wireCents,
	reasons: array(zBillingOpChargeReason.extend({
		amount_cents: wireCents,
		discount: SubscriptionDiscountSchema.optional()
	}))
});
var ReceiptPlanSchema = zBillingOpReceiptPlan.extend({
	price_cents: wireCents.optional(),
	monthly_price_cents: wireCents.optional()
});
var BillingOpStatusSchema = zBillingOpStatusResponse.extend({
	amount_charged_cents: wireCents.optional(),
	auto_top_up: zAcceptedAutoTopUpSettings.extend({
		monthly_budget_cents: wireCents,
		target_credits: wireCents,
		threshold_credits: wireCents
	}).optional(),
	credits_added: wireCents.optional(),
	charge_breakdown: ChargeBreakdownSchema.optional(),
	plan: ReceiptPlanSchema.optional(),
	topup_purchase_amount: zTopUpPurchaseAmount.extend({ amount_cents: wireCents }).optional()
});
/**
* The phases the contract defines as blocked on the customer. Neither advances
* on its own, so an operation reporting one waits on them even before it has a
* link to offer.
*/
function isBlockedOnCustomerPhase(phase) {
	return phase === "awaiting_payment_method" || phase === "awaiting_invoice_payment";
}
function isTerminal(state) {
	return state.phase !== "pending";
}
/** A continuation link the SDK will hand to a host: absolute and https, nothing else. */
function validateActionUrl(value) {
	if (value === void 0) return void 0;
	try {
		return new URL(value).protocol === "https:" ? value : void 0;
	} catch {
		return;
	}
}
function presentationOf(state) {
	return state.presentation === "hosted" ? {
		presentation: "hosted",
		hostedDestination: state.hostedDestination
	} : { presentation: "embedded" };
}
function identityOf(state) {
	return {
		id: state.id,
		kind: state.kind,
		scope: state.scope,
		observedAt: state.observedAt,
		attemptStartedAt: state.attemptStartedAt,
		...state.awaitedHere ? { awaitedHere: true } : {},
		...presentationOf(state)
	};
}
function withPhase(state, phase) {
	return {
		...identityOf(state),
		phase
	};
}
/**
* The server's `requires_action` is an echo of a challenge this tab already
* settled when it names the same client secret (or none). The tab's verdict
* stands until the intent actually moves.
*/
function echoesSettledChallenge(state, status) {
	const challenge = state.challenge;
	if (challenge === void 0) return false;
	if (status.authentication_state !== "requires_action") return false;
	if (challenge.status !== "completed" && challenge.status !== "failed") return false;
	return status.payment_intent_client_secret === void 0 || status.payment_intent_client_secret === challenge.clientSecret;
}
function nextChallenge(state, status) {
	const secret = status.payment_intent_client_secret;
	if (secret === void 0) return state.challenge;
	if (state.challenge?.clientSecret === secret) return state.challenge;
	if (state.presentation !== "embedded") return void 0;
	if (status.authentication_state !== "requires_action") return state.challenge;
	return {
		clientSecret: secret,
		status: "required"
	};
}
function terminalFromStatus(state, status) {
	if (status.status === "succeeded") return succeeded(state, status);
	if (status.status === "failed") return {
		...identityOf(state),
		phase: "failed",
		declineReason: status.decline_reason ?? "generic",
		...status.recovery_action === void 0 ? {} : { recoveryAction: status.recovery_action },
		retryable: status.retryable === true
	};
	if (status.status === "reconciliation_needed" || status.authentication_state === "reconciliation_needed") return withPhase(state, "reconciliation_needed");
}
function receiptOf(status) {
	const receipt = {
		...status.amount_charged_cents === void 0 ? {} : { amountChargedCents: status.amount_charged_cents },
		...status.auto_top_up_activation === void 0 ? {} : { autoTopUpActivation: status.auto_top_up_activation },
		...status.charge_breakdown === void 0 ? {} : { chargeBreakdown: status.charge_breakdown },
		...status.credits_added === void 0 ? {} : { creditsAdded: status.credits_added },
		...status.plan === void 0 ? {} : { plan: status.plan }
	};
	return Object.keys(receipt).length === 0 ? void 0 : receipt;
}
function succeeded(state, status) {
	const receipt = receiptOf(status);
	return {
		...withPhase(state, "succeeded"),
		...receipt === void 0 ? {} : { receipt }
	};
}
/**
* The charge went through and the server has not recorded its credits yet;
* reading the operation again fills them in.
*/
function isGrantLanding(state) {
	return state.phase === "succeeded" && state.receipt?.amountChargedCents !== void 0 && state.receipt.creditsAdded === void 0;
}
/** The charge went through and the server is still turning on the auto top-up it asked for. */
function isAutoTopUpActivating(state) {
	return state.phase === "succeeded" && state.receipt?.autoTopUpActivation === "pending";
}
/**
* A link echoed while this tab's completed challenge is still processing
* points at that same challenge; surfacing it would ask the customer to
* redo a step they just finished. A checkout waiting on a card keeps the
* link a resubmit reissued, because the server stores none for that phase.
*/
function nextActionUrl(state, status, authenticationState) {
	if (state.challenge?.status === "completed" && authenticationState !== "requires_action") return state.actionUrl;
	const served = validateActionUrl(status.action_url);
	return served === void 0 && status.phase === "awaiting_payment_method" ? state.actionUrl : served;
}
/**
* A retryable failure served without a reason reads as `generic`, as a
* terminal failure does, so the customer is offered the retry the state
* promises. A challenge this tab saw fail supplies its own reason.
*/
function nextDeclineReason(state, status, authenticationState) {
	if (authenticationState !== "failed_retryable") return void 0;
	const known = status.decline_reason ?? state.declineReason;
	if (known !== void 0 || state.challenge?.status === "failed") return known;
	return "generic";
}
function nextAuthenticationDeadline(state, status) {
	if (state.challenge?.status === "completed" && echoesSettledChallenge(state, status)) return state.authenticationDeadline;
	return status.authentication_deadline;
}
function reducePending(state, status) {
	if (status.id !== state.id) return state;
	const terminal = terminalFromStatus(state, status);
	if (terminal !== void 0) return terminal;
	const authenticationState = echoesSettledChallenge(state, status) ? state.authenticationState : status.authentication_state;
	const authenticationDeadline = nextAuthenticationDeadline(state, status);
	const actionUrl = nextActionUrl(state, status, authenticationState);
	const declineReason = nextDeclineReason(state, status, authenticationState);
	const { plan: _previousPlan, ...rest } = state;
	return {
		...rest,
		...status.plan === void 0 ? {} : { plan: status.plan },
		challenge: nextChallenge(state, status),
		authenticationState,
		authenticationDeadline,
		actionUrl,
		serverPhase: status.phase,
		declineReason,
		recoveryAction: status.recovery_action,
		cancelable: status.cancelable,
		customerActionSeen: state.customerActionSeen || actionUrl !== void 0 || isBlockedOnCustomerPhase(status.phase) || status.authentication_state === "requires_action"
	};
}
function settleChallenge(state, outcome) {
	if (state.challenge === void 0) return state;
	const challenge = {
		...state.challenge,
		status: outcome
	};
	if (outcome === "failed") return {
		...state,
		challenge,
		authenticationState: "failed_retryable",
		customerActionSeen: true
	};
	return {
		...state,
		challenge,
		authenticationState: "processing",
		authenticationDeadline: void 0,
		actionUrl: void 0,
		declineReason: void 0
	};
}
function reduceBillingOperation(state, event) {
	if (state.phase !== "pending") return state;
	switch (event.type) {
		case "status_polled": return reducePending(state, event.status);
		case "timed_out": return withPhase(state, "timed_out");
		case "superseded": return withPhase(state, "superseded");
		case "lost": return withPhase(state, "reconciliation_needed");
		case "presentation_switched": {
			if (event.presentation === state.presentation) return state;
			const { presentation, hostedDestination, ...rest } = state;
			return event.presentation === "hosted" ? {
				...rest,
				presentation: "hosted",
				hostedDestination: event.hostedDestination
			} : {
				...rest,
				presentation: "embedded",
				...state.challenge?.status === "failed" ? { challenge: {
					...state.challenge,
					status: "required"
				} } : {}
			};
		}
		case "challenge_started": return state.challenge?.status === "required" ? {
			...state,
			challenge: {
				...state.challenge,
				status: "in_progress"
			}
		} : state;
		case "challenge_settled": return settleChallenge(state, event.outcome);
		case "action_reissued": {
			const actionUrl = validateActionUrl(event.actionUrl);
			return actionUrl === void 0 ? state : {
				...state,
				actionUrl,
				customerActionSeen: true
			};
		}
	}
}
// packages/account-core/src/core/billing/operationPolicy.ts
/**
* The cadence and budget for observing one operation, taken from the cloud
* app's `billingOperationStore` rather than invented, so a consumer moving
* onto the SDK sees the same request rate and the same give-up points.
*/
var OPERATION_POLL_TIMING = {
	initialMs: 1e3,
	maxMs: 8e3,
	multiplier: 1.5,
	/** An operation parked on the customer is checked on a slow, flat cadence. */
	parkedMs: 3e4,
	/** Fast backoff for an actionless blocked wait: 20 turns of the 3 s PI status cache. */
	actionDiscoveryMs: 6e4
};
var OPERATION_POLL_BUDGET = {
	defaultMs: 12e4,
	/** A subscription may take minutes to discover that it needs the customer. */
	subscriptionDiscoveryMs: 3e5,
	/** Once the customer is involved, a bank challenge can idle for hours. */
	customerActionMs: 828e5
};
/**
* The one "customer can act here" rule both billing rails park on: a
* retryable failure to retry, a hosted page to visit, or an embedded
* challenge the server still says is required. A non-retryable decline never
* reaches it; the operation is terminal by then.
*/
function customerCanActHere(hold) {
	if (hold.authenticationState === "failed_retryable") return true;
	if (hold.offersHostedPage) return true;
	return hold.authenticationState === "requires_action" && (hold.challenge === "required" || hold.challenge === "in_progress");
}
/**
* The SDK renders one presentation: a hosted operation offers only its page,
* an embedded one only its challenge. The cloud app's
* `legacyOperationActionHold` names the rows where the two surfaces differ.
*/
function pendingOperationActionHold(state) {
	return state.presentation === "hosted" ? {
		authenticationState: state.authenticationState,
		offersHostedPage: state.actionUrl !== void 0
	} : {
		authenticationState: state.authenticationState,
		offersHostedPage: false,
		challenge: state.challenge?.status
	};
}
function customerCanAct(state) {
	return customerCanActHere(pendingOperationActionHold(state));
}
/**
* Waiting on the customer, not on the backend: a challenge to complete
* elsewhere, a hosted page to finish, a phase the server reports as blocked on
* them, or a declined attempt awaiting their retry. Once this tab's own
* challenge completes the state reads processing and nothing waits on the
* customer anymore.
*/
function isWaitingOnCustomer(state) {
	return state.authenticationState === "requires_action" || state.actionUrl !== void 0 || isBlockedOnCustomerPhase(state.serverPhase) || state.authenticationState === "failed_retryable" && state.customerActionSeen;
}
/**
* Parked only while the customer can act here. The server can report a
* blocked phase and a client secret before its cached `authentication_state`
* catches up, and the slow cadence would then hold a screen with no action.
*/
function isParkedOnCustomer(state) {
	return customerCanAct(state) && isWaitingOnCustomer(state);
}
/**
* Blocked on the customer with nothing to offer them yet: either the action
* is still on its way, or it belongs to someone else (a member without
* billing permission, a tab without embedded checkout).
*/
function isWaitingOnCustomerWithoutAction(state) {
	return !customerCanAct(state) && isWaitingOnCustomer(state);
}
/**
* `waitedWithoutActionMs` is how long the operation has continuously been
* {@link isWaitingOnCustomerWithoutAction}; past the discovery window it
* parks too, so an action that never arrives here costs the slow cadence.
*/
function nextPollDelayMs(state, previousDelayMs, waitedWithoutActionMs = 0) {
	if (state.challenge?.status !== "failed" && isParkedOnCustomer(state)) return OPERATION_POLL_TIMING.parkedMs;
	if (isWaitingOnCustomerWithoutAction(state) && waitedWithoutActionMs >= OPERATION_POLL_TIMING.actionDiscoveryMs) return OPERATION_POLL_TIMING.parkedMs;
	return backoffDelayMs(previousDelayMs);
}
/** The wait before the next read of an operation nothing is parked on: longer after each read, up to a cap. */
function backoffDelayMs(previousDelayMs) {
	return Math.min((previousDelayMs ?? OPERATION_POLL_TIMING.initialMs) * OPERATION_POLL_TIMING.multiplier, OPERATION_POLL_TIMING.maxMs);
}
function pollBudgetMs(state) {
	if (state.kind !== "cancel" && state.customerActionSeen) return OPERATION_POLL_BUDGET.customerActionMs;
	return state.kind === "subscription" ? OPERATION_POLL_BUDGET.subscriptionDiscoveryMs : OPERATION_POLL_BUDGET.defaultMs;
}
function hasExhaustedPollBudget(state, now) {
	return now - state.observedAt > pollBudgetMs(state);
}
// packages/account-core/src/core/billing/operationPointer.ts
/**
* The tab-local pointer to an operation this tab is observing, so a reload
* reattaches to the same `billing_op_id` instead of starting a replacement
* charge. The host supplies the storage (origin-scoped `sessionStorage` in a
* browser); the SDK owns the key, the shape, and the rule for when the
* pointer may go.
*
* The pointer is keyed by scope, so a workspace switch neither reads nor
* clears another workspace's operation, and switching back finds it again.
*/
var POINTER_KEY_PREFIX = "comfy:billing:operation";
var PointerSchema = object({
	operationId: string().min(1),
	kind: _enum([
		"subscription",
		"topup",
		"cancel"
	]),
	presentation: _enum(["embedded", "hosted"]),
	attemptStartedAt: number().finite(),
	/** This tab issued the operation and has not yet seen it succeed. */
	awaited: literal(true).optional(),
	/** The end this tab saw it reach, kept only by a store that retains settled pointers. */
	settled: _enum(["succeeded", "reconciliation_needed"]).optional(),
	/** The hosted step this page redirected to; the page it returns to reports the return. */
	redirect: object({
		destination: _enum(["stripe", "billing_web"]),
		step: _enum([
			"authentication",
			"payment_method",
			"invoice_payment",
			"checkout"
		]),
		method_kind: _enum([
			"card",
			"alipay",
			"other"
		]).optional()
	}).optional()
});
function operationPointerKey(scope) {
	return `${POINTER_KEY_PREFIX}:${scope.userId}:${scope.workspaceId}`;
}
/** Storage that throws (private mode, quota) reads as empty and writes as a no-op. */
function attempt(read, fallback) {
	try {
		return read();
	} catch {
		return fallback;
	}
}
function decodePointer(raw, now) {
	if (raw === null) return void 0;
	const parsed = PointerSchema.safeParse(attempt(() => JSON.parse(raw), null));
	if (!parsed.success) return void 0;
	const age = now - parsed.data.attemptStartedAt;
	return age >= 0 && age <= 864e5 ? parsed.data : void 0;
}
/** A success is no longer awaited; an operation still being reconciled is. */
function settledPointer(pointer, phase) {
	if (phase === "reconciliation_needed") return {
		...pointer,
		settled: phase
	};
	const { awaited: _seen, ...rest } = pointer;
	return {
		...rest,
		settled: phase
	};
}
function createOperationPointerStore(storage, now = Date.now, { retainSettled = false } = {}) {
	const read = (scope) => {
		const key = operationPointerKey(scope);
		const pointer = decodePointer(attempt(() => storage.getItem(key), null), now());
		if (pointer === void 0) attempt(() => storage.removeItem(key), void 0);
		return pointer;
	};
	const write = (scope, pointer) => attempt(() => storage.setItem(operationPointerKey(scope), JSON.stringify(pointer)), void 0);
	const clear = (scope, operationId) => {
		if (operationId !== void 0 && read(scope)?.operationId !== operationId) return;
		attempt(() => storage.removeItem(operationPointerKey(scope)), void 0);
	};
	const retain = (state, phase) => {
		const pointer = read(state.scope);
		if (pointer?.operationId !== state.id) return;
		write(state.scope, settledPointer(pointer, phase));
	};
	const settle = (state) => {
		switch (state.phase) {
			case "pending":
			case "timed_out":
			case "superseded": return;
			case "failed":
				clear(state.scope, state.id);
				return;
			case "succeeded":
			case "reconciliation_needed": if (retainSettled) retain(state, state.phase);
			else clear(state.scope, state.id);
		}
	};
	return {
		read,
		write,
		clear,
		settle
	};
}
/** A store for hosts without tab-local storage: nothing is ever recovered. */
var NO_POINTER_STORE = {
	read: () => void 0,
	write: () => {},
	clear: () => {},
	settle: () => {}
};
// packages/account-core/src/core/billing/presentation.ts
function selectBillingPresentation(input) {
	if (input.hostedUrl !== void 0 && input.clientSecret === void 0) return "hosted";
	if (!input.embeddedCheckoutAvailable) return "hosted";
	return input.billingRail === "stripe" ? "embedded" : "hosted";
}
// packages/account-core/src/core/billing/paymentFriction.ts
/**
* What one transition of a pending operation put in the customer's way: a
* challenge first required under a client secret, this tab's verdict on it,
* or a retryable decline with a reason the operation did not hold before.
* The first decline the server reports for a challenge this tab already saw
* fail is the same failure, so it is not reported twice.
*/
function paymentFrictionBetween(before, after) {
	if (after.phase !== "pending") return [];
	const earlier = before?.phase === "pending" ? before : void 0;
	return [...challengeSignals(earlier?.challenge, after.challenge), ...declineSignals(earlier, after)];
}
function challengeSignals(before, after) {
	if (after === void 0) return [];
	if (after.clientSecret !== before?.clientSecret) return after.status === "required" ? [{ stage: "challenge_required" }] : [];
	if (after.status === before.status) return [];
	if (after.status === "completed") return [{ stage: "challenge_completed" }];
	if (after.status === "failed") return [{ stage: "challenge_failed" }];
	return [];
}
function declineSignals(before, after) {
	const reason = after.declineReason;
	if (reason === void 0 || reason === before?.declineReason) return [];
	return after.presentation === "embedded" && after.challenge?.status === "failed" && before?.declineReason === void 0 ? [] : [{
		stage: "challenge_failed",
		declineReason: reason
	}];
}
// packages/account-core/src/core/billing/operationLifecycle.ts
/**
* The operation lifecycle every billing command sits on: adopt a
* `billing_op_id`, observe it to a terminal state, and reattach to it after a
* reload, a focus, or a return to the workspace — without ever creating a
* replacement operation. Commands issue the request; this owns everything
* that happens to the id afterwards.
*
* Framework-free by construction. Nothing here opens a URL, drives a
* payment-provider challenge, or listens to a document: a host renders the
* state (`actionUrl`, `challenge`), performs those effects itself, and
* reports back through `reportChallenge*` and `wake`.
*
* Behavior is ported from the cloud app's `billingOperationStore` — the
* cadence, the budgets, the parked-on-customer rules, the challenge echo
* suppression — and from the pending-checkout pointer's terminal rule; the
* wiring onto the scope source, the scope tracker, and the generated
* contract is new.
*/
/** Settled, but a later read may still change what the operation reports. */
function isStillSettling(state) {
	return state.phase === "reconciliation_needed" || isGrantLanding(state) || isAutoTopUpActivating(state);
}
function operationRoute(operationId) {
	return `/billing/ops/${encodeURIComponent(operationId)}`;
}
var NOT_AUTHENTICATED = {
	status: "error",
	code: "NOT_AUTHENTICATED"
};
var SUPERSEDED$1 = {
	status: "error",
	code: "SUPERSEDED"
};
var OPERATION_ALREADY_PENDING = {
	status: "error",
	code: "OPERATION_ALREADY_PENDING"
};
/** The attempt a pointer remembers, picked up again by this tab. */
function resumedFrom(pointer) {
	return {
		presentation: pointer.presentation,
		attemptStartedAt: pointer.attemptStartedAt,
		resumed: true,
		awaitedHere: pointer.awaited === true,
		...pointer.settled === void 0 ? {} : { reportedAs: pointer.settled },
		...pointer.redirect === void 0 ? {} : { returnedFrom: pointer.redirect }
	};
}
function continuationOf(issued) {
	return {
		...issued.actionUrl === void 0 ? {} : { actionUrl: issued.actionUrl },
		...issued.clientSecret === void 0 ? {} : { clientSecret: issued.clientSecret }
	};
}
function pendingFromStatus(status) {
	if (status.pending_billing_op_id === void 0) return void 0;
	return {
		id: status.pending_billing_op_id,
		kind: status.pending_billing_op_type === "topup" ? "topup" : "subscription",
		...continuationOf({
			actionUrl: status.action_url,
			clientSecret: status.payment_intent_client_secret
		})
	};
}
function initialPendingState(input, observedAt, presentation) {
	const actionUrl = validateActionUrl(input.actionUrl);
	const challenge = input.clientSecret === void 0 || input.presentation !== "embedded" ? void 0 : {
		clientSecret: input.clientSecret,
		status: "required"
	};
	return {
		id: input.id,
		kind: input.kind,
		scope: input.context.scope,
		...presentation,
		observedAt,
		attemptStartedAt: input.attemptStartedAt,
		...input.awaitedHere ? { awaitedHere: true } : {},
		phase: "pending",
		...actionUrl === void 0 ? {} : { actionUrl },
		...challenge === void 0 ? {} : { challenge },
		customerActionSeen: actionUrl !== void 0 || input.clientSecret !== void 0
	};
}
function failureCategoryFor(state) {
	switch (state.phase) {
		case "succeeded": return;
		case "failed": return state.kind === "cancel" ? "api_rejected" : "provider_decline";
		case "timed_out": return "poll_timeout";
		case "reconciliation_needed": return "reconciliation_needed";
		case "superseded": return "stale_operation";
	}
}
var FRICTION_EVENT_NAME = {
	challenge_required: BILLING_CHECKOUT_FRICTION_TELEMETRY_EVENT.challengeRequired,
	challenge_completed: BILLING_CHECKOUT_FRICTION_TELEMETRY_EVENT.challengeCompleted,
	challenge_failed: BILLING_CHECKOUT_FRICTION_TELEMETRY_EVENT.challengeFailed
};
/** What the hosted page asks of the customer, from what the server waits on. */
function hostedStepOf(state) {
	if (state.authenticationState === "requires_action" || state.presentation === "embedded" && state.challenge !== void 0) return "authentication";
	if (state.serverPhase === "awaiting_payment_method") return "payment_method";
	if (state.serverPhase === "awaiting_invoice_payment") return "invoice_payment";
	return "checkout";
}
/** The pause is this tab's own challenge on screen; a hosted page never pauses. */
function isDrivingChallenge(state) {
	return state.presentation === "embedded" && state.challenge?.status === "in_progress";
}
function createBillingOperationLifecycle(options) {
	const { transport, scopeSource, statusReader, embeddedCheckoutAvailable = () => false, hostedDestination = () => "stripe", onTelemetry, now = Date.now } = options;
	const pointers = options.pointerStorage === void 0 ? NO_POINTER_STORE : createOperationPointerStore(options.pointerStorage, now, { retainSettled: options.retainSettledPointer === true });
	const operations = /* @__PURE__ */ new Map();
	const inFlightCommands = /* @__PURE__ */ new Map();
	let commandsBegun = 0;
	const listeners = /* @__PURE__ */ new Set();
	const lifetime = { disposed: false };
	const scopeTracker = createBillingScopeTracker(scopeSource, () => {
		for (const record of operations.values()) dispatch(record, { type: "superseded" });
	});
	function isLive(context) {
		return !lifetime.disposed && scopeTracker.isCurrent(context);
	}
	function publish(record) {
		for (const listener of Array.from(listeners)) listener(record.state);
	}
	function stopTimer(record) {
		if (record.timer === void 0) return;
		clearTimeout(record.timer);
		record.timer = void 0;
	}
	function report(record, event) {
		if (record.reportedAs === void 0) onTelemetry?.(event);
	}
	function emitTerminalTelemetry(record) {
		const state = record.state;
		if (!isTerminal(state)) return;
		const category = failureCategoryFor(state);
		report(record, {
			name: state.phase === "succeeded" ? BILLING_OPERATION_TELEMETRY_EVENT.succeeded : state.phase === "timed_out" ? BILLING_OPERATION_TELEMETRY_EVENT.timeout : BILLING_OPERATION_TELEMETRY_EVENT.failed,
			billing_op_id: state.id,
			operation_type: state.kind,
			presentation: state.presentation,
			resumed: record.resumed,
			...category === void 0 ? {} : { failure_category: category },
			...state.phase === "failed" ? { decline_reason: state.declineReason } : {},
			duration_ms: now() - state.attemptStartedAt
		});
	}
	function emitFrictionTelemetry(record, before) {
		const state = record.state;
		for (const signal of paymentFrictionBetween(before, state)) report(record, {
			name: FRICTION_EVENT_NAME[signal.stage],
			billing_op_id: state.id,
			operation_type: state.kind,
			presentation: state.presentation,
			resumed: record.resumed,
			..."declineReason" in signal && signal.declineReason !== void 0 ? { decline_reason: signal.declineReason } : {}
		});
	}
	function dispatch(record, event) {
		const before = record.state;
		const next = reduceBillingOperation(before, event);
		if (next === before) return;
		record.state = next;
		emitFrictionTelemetry(record, before);
		if (isTerminal(next)) {
			stopTimer(record);
			pointers.settle(next);
			emitTerminalTelemetry(record);
			record.resolveSettled(next);
		}
		publish(record);
	}
	function schedule(record) {
		if (record.state.phase !== "pending") return;
		stopTimer(record);
		record.waitingWithoutActionSince = isWaitingOnCustomerWithoutAction(record.state) ? record.waitingWithoutActionSince ?? now() : void 0;
		const delayMs = nextPollDelayMs(record.state, record.delayMs, record.waitingWithoutActionSince === void 0 ? 0 : now() - record.waitingWithoutActionSince);
		record.delayMs = delayMs;
		record.timer = setTimeout(() => void poll(record), delayMs);
	}
	function poll(record) {
		if (record.inFlightPoll !== void 0) return record.inFlightPoll;
		const request = pollOnce(record).finally(() => {
			record.inFlightPoll = void 0;
		});
		record.inFlightPoll = request;
		return request;
	}
	function savedRedirect(scope, operationId) {
		const saved = pointers.read(scope);
		return saved?.operationId === operationId ? saved.redirect : void 0;
	}
	function writePointer(record, redirect) {
		const { state, reportedAs } = record;
		pointers.write(record.context.scope, {
			operationId: state.id,
			kind: state.kind,
			presentation: state.presentation,
			attemptStartedAt: state.attemptStartedAt,
			...state.awaitedHere ? { awaited: true } : {},
			...redirect === void 0 ? {} : { redirect },
			...reportedAs === void 0 ? {} : { settled: reportedAs }
		});
	}
	function emitHostedStepTelemetry(record, name, visit) {
		report(record, {
			name,
			billing_op_id: record.state.id,
			operation_type: record.state.kind,
			presentation: record.state.presentation,
			resumed: record.resumed,
			...visit
		});
	}
	function readOperation(operationId) {
		return readValidatedBillingResponse(transport, {
			method: "GET",
			route: operationRoute(operationId)
		}, (body) => BillingOpStatusSchema.safeParse(body));
	}
	function continueOrExpire(record) {
		if (record.state.phase !== "pending") return;
		if (hasExhaustedPollBudget(record.state, now())) {
			dispatch(record, { type: "timed_out" });
			return;
		}
		schedule(record);
	}
	async function pollOnce(record) {
		const state = record.state;
		if (state.phase !== "pending") return;
		stopTimer(record);
		if (isDrivingChallenge(state)) return;
		if (!scopeTracker.isCurrent(record.context)) {
			dispatch(record, { type: "superseded" });
			return;
		}
		if (hasExhaustedPollBudget(state, now())) {
			dispatch(record, { type: "timed_out" });
			return;
		}
		const response = await readOperation(state.id);
		if (record.state.phase !== "pending") return;
		if (!isLive(record.context)) {
			dispatch(record, { type: "superseded" });
			return;
		}
		applyPollResponse(record, response);
	}
	function applyPollResponse(record, response) {
		if (response.status === "ok") {
			dispatch(record, {
				type: "status_polled",
				status: response.value.data
			});
			continueOrExpire(record);
			return;
		}
		if (response.code === "SUPERSEDED" || response.code === "ACCESS_DENIED" || response.code === "NOT_AUTHENTICATED") dispatch(record, { type: "superseded" });
		else if (response.code === "NOT_FOUND") dispatch(record, { type: "lost" });
		else continueOrExpire(record);
	}
	/** Read at every adoption, so an operation recovered from the pointer lands on today's destination. */
	function destinationFor(presentation) {
		return presentation === "hosted" ? {
			presentation,
			hostedDestination: hostedDestination()
		} : { presentation };
	}
	/**
	* An id is observed afresh once this tab has stopped learning anything new
	* about it: its poll budget ran out or it left the scope. One the server
	* parked for reconciliation, or a success whose credits were still landing,
	* is observed afresh only for a caller reading settled operations, since
	* the server may since have settled it or recorded the grant.
	*/
	function adopt(input, includeSettled = false) {
		const existing = operations.get(input.id);
		if (existing !== void 0 && existing.state.phase !== "timed_out" && existing.state.phase !== "superseded" && !(includeSettled && isStillSettling(existing.state))) return existing;
		const state = initialPendingState(input, now(), destinationFor(input.presentation));
		let resolveSettled = () => {};
		const settled = new Promise((resolve) => {
			resolveSettled = resolve;
		});
		const record = {
			state,
			context: input.context,
			resumed: input.resumed,
			reportedAs: input.reportedAs,
			delayMs: void 0,
			waitingWithoutActionSince: void 0,
			timer: void 0,
			inFlightPoll: void 0,
			awaitingReturn: void 0,
			settled,
			resolveSettled
		};
		operations.set(input.id, record);
		writePointer(record);
		report(record, {
			name: BILLING_OPERATION_TELEMETRY_EVENT.started,
			billing_op_id: input.id,
			operation_type: input.kind,
			presentation: input.presentation,
			resumed: input.resumed
		});
		emitFrictionTelemetry(record, void 0);
		if (input.returnedFrom !== void 0) emitHostedStepTelemetry(record, BILLING_CHECKOUT_FRICTION_TELEMETRY_EVENT.returned, {
			...input.returnedFrom,
			navigation: "redirect"
		});
		startObserving(record, input, state);
		return record;
	}
	function startObserving(record, input, state) {
		if (input.initialStatus !== void 0) {
			dispatch(record, {
				type: "status_polled",
				status: input.initialStatus
			});
			continueOrExpire(record);
			return;
		}
		if (!input.resumed || state.actionUrl !== void 0) publish(record);
		poll(record);
	}
	function routeFor(rail, issued) {
		return selectBillingPresentation({
			embeddedCheckoutAvailable: embeddedCheckoutAvailable(),
			billingRail: rail,
			...issued.actionUrl === void 0 ? {} : { hostedUrl: issued.actionUrl },
			...issued.clientSecret === void 0 ? {} : { clientSecret: issued.clientSecret }
		});
	}
	async function beginOnce(kind, context, issue) {
		const status = await statusReader.read();
		if (!isLive(context)) return SUPERSEDED$1;
		if (status.status === "error") return status;
		const rail = status.value.status.billing_rail;
		const parked = await resubmitTarget(pendingFromStatus(status.value.status), kind);
		if (!isLive(context)) return SUPERSEDED$1;
		if (parked === "refused") return OPERATION_ALREADY_PENDING;
		const attemptStartedAt = now();
		const issued = await issue(context.scope);
		if (!isLive(context)) return leftScope(context, kind, rail, issued, attemptStartedAt);
		if (issued.status === "error") return issued;
		const resumed = parked === void 0 ? void 0 : resumeParked(parked, issued.value);
		if (resumed !== void 0) return {
			status: "ok",
			value: resumed
		};
		return {
			status: "ok",
			value: adopt({
				id: issued.value.operationId,
				kind,
				context,
				presentation: routeFor(rail, issued.value),
				...continuationOf(issued.value),
				attemptStartedAt,
				resumed: false,
				awaitedHere: true
			}).state
		};
	}
	function leftScope(context, kind, rail, issued, attemptStartedAt) {
		if (issued.status === "ok") pointers.write(context.scope, {
			operationId: issued.value.operationId,
			kind,
			presentation: routeFor(rail, issued.value),
			attemptStartedAt,
			awaited: true
		});
		return SUPERSEDED$1;
	}
	/**
	* Declines rather than joins an operation of this kind the server already
	* has pending, because the status names no plan: this caller asked for one
	* outcome and the parked attempt settles another, so reporting that one as
	* this command's result would tell the customer they bought something they
	* did not choose. recover() is where a deliberate return to it belongs.
	*
	* The exception is a checkout this tab watches parked on a card. The server
	* keeps no link back to it, and a resubmit is how it resumes that checkout
	* or replaces it, so the command goes through with that record in hand.
	*/
	async function resubmitTarget(pending, kind) {
		if (pending?.kind !== kind) return void 0;
		const record = operations.get(pending.id);
		if (record?.state.phase === "pending" && record.state.serverPhase === void 0) {
			const read = await readOperation(pending.id);
			if (read.status === "ok") dispatch(record, {
				type: "status_polled",
				status: read.value.data
			});
		}
		return record?.state.phase === "pending" && record.state.serverPhase === "awaiting_payment_method" ? record : "refused";
	}
	/**
	* The same id is the parked checkout resumed, with the fresh hosted step the
	* server minted for it; another id replaced it, so this tab stops watching.
	*/
	function resumeParked(parked, issued) {
		if (parked.state.id !== issued.operationId) {
			dispatch(parked, { type: "superseded" });
			return;
		}
		if (issued.actionUrl !== void 0) dispatch(parked, {
			type: "action_reissued",
			actionUrl: issued.actionUrl
		});
		return parked.state;
	}
	function begin(kind, issue) {
		if (lifetime.disposed) return Promise.resolve(SUPERSEDED$1);
		const context = scopeTracker.capture();
		if (context === void 0) return Promise.resolve(NOT_AUTHENTICATED);
		commandsBegun++;
		const inFlight = inFlightCommands.get(kind);
		if (inFlight !== void 0 && isLive(inFlight.context)) return inFlight.promise;
		const attempt = beginOnce(kind, context, issue).finally(() => {
			if (inFlightCommands.get(kind)?.promise === attempt) inFlightCommands.delete(kind);
		});
		inFlightCommands.set(kind, {
			context,
			promise: attempt
		});
		return attempt;
	}
	function fromPointer(pointer, context) {
		return {
			id: pointer.operationId,
			kind: pointer.kind,
			context,
			...resumedFrom(pointer)
		};
	}
	function recoverFromPointer(failure, pointer, context, includeSettled) {
		if (failure.code !== "REQUEST_FAILED" || pointer === void 0) return failure;
		return {
			status: "ok",
			value: adopt(fromPointer(pointer, context), includeSettled).state
		};
	}
	function resumeServerPending(pending, rail, pointer, context, includeSettled) {
		const known = pointer?.operationId === pending.id ? pointer : void 0;
		return {
			status: "ok",
			value: adopt({
				...pending,
				context,
				...known === void 0 ? {
					presentation: routeFor(rail, pending),
					attemptStartedAt: now(),
					resumed: true,
					awaitedHere: false
				} : resumedFrom(known)
			}, includeSettled).state
		};
	}
	async function probePointer(pointer, context, includeSettled) {
		const probe = await readOperation(pointer.operationId);
		if (!isLive(context)) return SUPERSEDED$1;
		if (probe.status === "error") {
			if (probe.code !== "NOT_FOUND") return probe;
			pointers.clear(context.scope, pointer.operationId);
			return {
				status: "ok",
				value: void 0
			};
		}
		return {
			status: "ok",
			value: adopt({
				...fromPointer(pointer, context),
				initialStatus: probe.value.data
			}, includeSettled).state
		};
	}
	/** A settled pointer answers only a caller that asked for it. */
	function readPointer(scope, includeSettled) {
		const pointer = pointers.read(scope);
		return pointer?.settled === void 0 || includeSettled ? pointer : void 0;
	}
	async function recoverNamed(named, rail, pointer, context, includeSettled) {
		const read = await readOperation(named.id);
		if (!isLive(context) || commandsBegun !== named.commandsAtStart) return SUPERSEDED$1;
		if (read.status === "error") return read.code === "NOT_FOUND" ? {
			status: "ok",
			value: void 0
		} : read;
		const served = continuationOf({
			actionUrl: read.value.data.action_url,
			clientSecret: read.value.data.payment_intent_client_secret
		});
		const known = pointer?.operationId === named.id ? pointer : void 0;
		return {
			status: "ok",
			value: adopt({
				id: named.id,
				kind: named.kind,
				context,
				...served,
				initialStatus: read.value.data,
				...known === void 0 ? {
					presentation: routeFor(rail, served),
					attemptStartedAt: now(),
					resumed: true,
					awaitedHere: false
				} : resumedFrom(known)
			}, includeSettled).state
		};
	}
	async function recover({ includeSettled = false, operation } = {}) {
		if (lifetime.disposed) return SUPERSEDED$1;
		const context = scopeTracker.capture();
		if (context === void 0) return NOT_AUTHENTICATED;
		const named = operation === void 0 ? void 0 : {
			...operation,
			commandsAtStart: commandsBegun
		};
		const status = await statusReader.read();
		if (!isLive(context)) return SUPERSEDED$1;
		const pointer = readPointer(context.scope, includeSettled);
		if (status.status === "error") return recoverFromPointer(status, pointer, context, includeSettled);
		return recoverServed(status.value.status, named, pointer, context, includeSettled);
	}
	function recoverServed(status, operation, pointer, context, includeSettled) {
		const pending = pendingFromStatus(status);
		if (operation !== void 0 && pending?.id !== operation.id) return recoverNamed(operation, status.billing_rail, pointer, context, includeSettled);
		if (pending !== void 0) return Promise.resolve(resumeServerPending(pending, status.billing_rail, pointer, context, includeSettled));
		if (pointer === void 0) return Promise.resolve({
			status: "ok",
			value: void 0
		});
		return probePointer(pointer, context, includeSettled);
	}
	function wake() {
		for (const record of operations.values()) {
			reportReturnFromNewTab(record);
			if (record.state.phase !== "pending") continue;
			if (isDrivingChallenge(record.state)) continue;
			poll(record);
		}
	}
	function refusedSwitch(state, presentation) {
		if (state.presentation === presentation) return "unchanged";
		if (presentation === "hosted") return state.actionUrl === void 0 ? "no_hosted_url" : void 0;
		return !embeddedCheckoutAvailable() || state.challenge === void 0 ? "embedded_unavailable" : void 0;
	}
	function switchEvent(presentation) {
		return presentation === "hosted" ? {
			type: "presentation_switched",
			presentation,
			hostedDestination: hostedDestination()
		} : {
			type: "presentation_switched",
			presentation
		};
	}
	function switchPresentation(operationId, presentation) {
		const record = operations.get(operationId);
		if (record === void 0) return "unknown_operation";
		const state = record.state;
		if (state.phase !== "pending") return "not_pending";
		const refusal = refusedSwitch(state, presentation);
		if (refusal !== void 0) return refusal;
		dispatch(record, switchEvent(presentation));
		writePointer(record, savedRedirect(record.context.scope, operationId));
		record.delayMs = void 0;
		schedule(record);
		return "switched";
	}
	function reportReturnFromNewTab(record) {
		const visit = record.awaitingReturn;
		if (visit === void 0) return;
		record.awaitingReturn = void 0;
		emitHostedStepTelemetry(record, BILLING_CHECKOUT_FRICTION_TELEMETRY_EVENT.returned, visit);
	}
	function reportHostedStepOpened(operationId, navigation, methodKind) {
		const record = operations.get(operationId);
		if (record === void 0 || record.state.phase !== "pending") return;
		const state = record.state;
		const redirect = {
			destination: state.presentation === "hosted" ? state.hostedDestination : "stripe",
			step: hostedStepOf(state),
			...methodKind === void 0 ? {} : { method_kind: methodKind }
		};
		const visit = {
			...redirect,
			navigation
		};
		if (navigation === "redirect") writePointer(record, redirect);
		else record.awaitingReturn = visit;
		emitHostedStepTelemetry(record, BILLING_CHECKOUT_FRICTION_TELEMETRY_EVENT.redirectStarted, visit);
	}
	function reportChallengeStarted(operationId) {
		const record = operations.get(operationId);
		if (record === void 0) return;
		dispatch(record, { type: "challenge_started" });
		if (record.state.phase === "pending" && isDrivingChallenge(record.state)) stopTimer(record);
	}
	function reportChallengeSettled(operationId, outcome) {
		const record = operations.get(operationId);
		if (record === void 0 || record.state.phase !== "pending") return;
		dispatch(record, {
			type: "challenge_settled",
			outcome
		});
		record.delayMs = void 0;
		if (outcome === "completed") poll(record);
		else schedule(record);
	}
	return {
		begin,
		recover,
		wake,
		switchPresentation,
		reportHostedStepOpened,
		reportChallengeStarted,
		reportChallengeSettled,
		get: (operationId) => operations.get(operationId)?.state,
		getSnapshot: () => [...operations.values()].map((record) => record.state),
		subscribe: (listener) => {
			listeners.add(listener);
			return () => listeners.delete(listener);
		},
		settled: (operationId) => operations.get(operationId)?.settled,
		dispose: () => {
			lifetime.disposed = true;
			for (const record of operations.values()) {
				stopTimer(record);
				const next = reduceBillingOperation(record.state, { type: "superseded" });
				if (next === record.state) continue;
				record.state = next;
				record.resolveSettled(next);
			}
			operations.clear();
			inFlightCommands.clear();
			listeners.clear();
			scopeTracker.dispose();
		}
	};
}
// packages/account-core/src/core/billing/telemetry/operationLifecycleEvent.ts
/**
* The lifecycle's event onto the poller's `billing.operation.*` stages, so
* both rails count in one funnel; only this rail sets `presentation` and
* `resumed`. Friction inside the operation maps onto `billing.checkout.*`.
*/
function toBillingTelemetryEvent(event, paymentIntentSource) {
	const friction = {
		operation: "checkout",
		outcome: "pending",
		billing_client: "sdk",
		operation_type: event.operation_type,
		billing_op_id: event.billing_op_id,
		presentation: event.presentation,
		resumed: event.resumed
	};
	if (event.name === BILLING_CHECKOUT_FRICTION_TELEMETRY_EVENT.redirectStarted || event.name === BILLING_CHECKOUT_FRICTION_TELEMETRY_EVENT.returned) return {
		...friction,
		stage: event.name === BILLING_CHECKOUT_FRICTION_TELEMETRY_EVENT.returned ? "returned" : "redirect_started",
		destination: event.destination,
		step: event.step,
		navigation: event.navigation,
		...event.method_kind === void 0 ? {} : { method_kind: event.method_kind }
	};
	const shared = {
		operation: "operation",
		billing_client: "sdk",
		operation_type: event.operation_type,
		billing_op_id: event.billing_op_id,
		presentation: event.presentation,
		resumed: event.resumed,
		...paymentIntentSource === void 0 ? {} : { payment_intent_source: paymentIntentSource },
		..."duration_ms" in event && event.duration_ms !== void 0 ? { duration_ms: event.duration_ms } : {}
	};
	switch (event.name) {
		case BILLING_OPERATION_TELEMETRY_EVENT.started: return {
			...shared,
			stage: "started",
			outcome: "pending"
		};
		case BILLING_OPERATION_TELEMETRY_EVENT.succeeded: return {
			...shared,
			stage: "succeeded",
			outcome: "success"
		};
		case BILLING_OPERATION_TELEMETRY_EVENT.timeout: return {
			...shared,
			stage: "timeout",
			outcome: "failure",
			failure_category: "poll_timeout"
		};
		case BILLING_OPERATION_TELEMETRY_EVENT.failed: return {
			...shared,
			stage: "failed",
			outcome: "failure",
			failure_category: event.failure_category ?? "provider_decline",
			decline_reason: event.decline_reason
		};
		case BILLING_CHECKOUT_FRICTION_TELEMETRY_EVENT.challengeRequired: return {
			...friction,
			stage: "challenge_required"
		};
		case BILLING_CHECKOUT_FRICTION_TELEMETRY_EVENT.challengeCompleted: return {
			...friction,
			stage: "challenge_completed"
		};
		case BILLING_CHECKOUT_FRICTION_TELEMETRY_EVENT.challengeFailed: return {
			...friction,
			stage: "challenge_failed",
			...event.decline_reason === void 0 ? {} : { decline_reason: event.decline_reason }
		};
	}
}
// packages/account-core/src/core/billing/subscriptionCommands.ts
/**
* The subscription commands on the shared operation lifecycle: subscribe,
* resubscribe, cancel, and the payment portal. Each one encodes its request
* against the generated contract, issues it through `lifecycle.begin`, and
* waits for the settled operation; polling, routing, recovery, and telemetry
* stay in the lifecycle. `previewSubscribe` sits beside them without a
* lifecycle: it only quotes a change.
*
* No command decides for the server whether a transition is allowed
* (`../../../docs/billing-command-eligibility.md`). Server codes are matched
* against the closed set named here; a code outside it reaches the caller only
* as the transport's coded failure.
*/
var SUBSCRIBE_ROUTE = "/billing/subscribe";
var RESUBSCRIBE_ROUTE = "/billing/subscription/resubscribe";
var CANCEL_SUBSCRIPTION_ROUTE = "/billing/subscription/cancel";
var PAYMENT_PORTAL_ROUTE = "/billing/payment-portal";
var PREVIEW_SUBSCRIBE_ROUTE = "/billing/preview-subscribe";
function cancelOperationRoute(operationId) {
	return `${operationRoute(operationId)}/cancel`;
}
/** The closed set of `serverCode` values these commands act on. */
var NO_ACTIVE_SUBSCRIPTION_SERVER_CODE = "NO_ACTIVE_SUBSCRIPTION";
var REACTIVATION_CONFIRMATION_REQUIRED_SERVER_CODE = "REACTIVATION_CONFIRMATION_REQUIRED";
var NOT_SCHEDULED_FOR_CANCELLATION_SERVER_CODE = "NOT_SCHEDULED_FOR_CANCELLATION";
var ALREADY_CANCELED_SERVER_CODE = "ALREADY_CANCELED";
var SUBSCRIPTION_QUOTE_STALE_SERVER_CODE = "SUBSCRIPTION_QUOTE_STALE";
var SUBSCRIPTION_CHANGE_IN_PROGRESS_SERVER_CODE = "SUBSCRIPTION_CHANGE_IN_PROGRESS";
var CANCEL_REFUSAL_SERVER_CODES = ["NOT_CANCELABLE", "PAYMENT_IN_FLIGHT"];
var PlanInfoSchema = zPreviewPlanInfo.extend({
	credits_cents: wireCents,
	price_cents: wireCents,
	list_price_cents: wireCents.optional(),
	monthly_list_price_cents: wireCents.optional(),
	monthly_price_cents: wireCents.optional(),
	seat_summary: zPreviewPlanInfo.shape.seat_summary.extend({
		total_cost_cents: wireCents,
		total_credits_cents: wireCents
	})
});
var PreviewSchema = zPreviewSubscribeResponse.extend({
	amount_due_cents: wireCents.optional(),
	cost_next_period_cents: wireCents,
	cost_today_cents: wireCents,
	credits_next_period_cents: wireCents,
	credits_today_cents: wireCents,
	credits_today: wireCents.nonnegative().optional(),
	credits_next_period: wireCents.nonnegative().optional(),
	renewal_amount_cents: wireCents.optional(),
	subtotal_cents: wireCents.optional(),
	balance_applied_cents: wireCents.optional(),
	proration_remaining_cents: wireCents.optional(),
	proration_unused_cents: wireCents.optional(),
	current_plan: PlanInfoSchema.optional(),
	new_plan: PlanInfoSchema,
	discounts: array(SubscriptionDiscountSchema).optional()
});
var ALREADY_HELD$1 = {
	status: "ok",
	value: { phase: "succeeded" }
};
function coded(code) {
	return {
		status: "error",
		code
	};
}
/**
* A server code is trusted as state only from a 4xx: a 5xx echoing the code
* is an upstream failure that happens to carry it, and the state it names
* cannot be assumed to hold.
*/
function refusedWith(failure, serverCode) {
	return matchesServerCode(failure, serverCode) && failure.httpStatus !== void 0 && failure.httpStatus >= 400 && failure.httpStatus < 500;
}
/**
* The server's refusal because another subscription operation is still open
* is the same answer the lifecycle gives when it sees that operation first.
*/
function refusedWhilePending(failure) {
	return refusedWith(failure, SUBSCRIPTION_CHANGE_IN_PROGRESS_SERVER_CODE) ? {
		...failure,
		code: "OPERATION_ALREADY_PENDING"
	} : failure;
}
function mapServerCode(failure, alreadyHeldCode) {
	if (refusedWith(failure, alreadyHeldCode)) return { status: "already_held" };
	return matchesServerCode(failure, NO_ACTIVE_SUBSCRIPTION_SERVER_CODE) ? coded("NO_ACTIVE_SUBSCRIPTION") : refusedWhilePending(failure);
}
function dropEmpty(value) {
	return value === "" ? void 0 : value;
}
function previewRequestBody(input) {
	const { planSlug, promotionCode, teamCreditStopId, checkoutAttemptId } = input;
	return {
		plan_slug: planSlug,
		...promotionCode === void 0 ? {} : { promotion_code: promotionCode },
		...teamCreditStopId === void 0 ? {} : { team_credit_stop_id: teamCreditStopId },
		...checkoutAttemptId === void 0 ? {} : { checkout_attempt_id: checkoutAttemptId }
	};
}
function createBillingCommands(options) {
	const { transport, lifecycle, statusReader, capabilities, credits, idempotencyKey = () => crypto.randomUUID() } = options;
	async function refreshAfterSuccess() {
		capabilities.invalidate();
		await Promise.all([credits.read(), statusReader.read()]);
	}
	function post(route, body, parse, key) {
		return readValidatedBillingResponse(transport, {
			method: "POST",
			route,
			body,
			...key === void 0 ? {} : { idempotencyKey: key }
		}, parse);
	}
	async function settle(kind, issue) {
		const verdict = {};
		const issued = {};
		const began = await lifecycle.begin(kind, async () => {
			const outcome = await issue();
			if (outcome.status === "ok") {
				issued.value = outcome;
				return outcome;
			}
			verdict.value = outcome;
			return {
				status: "error",
				code: "REQUEST_FAILED"
			};
		});
		if (verdict.value !== void 0) {
			if (verdict.value.status !== "already_held") return verdict.value;
			await refreshAfterSuccess();
			return ALREADY_HELD$1;
		}
		if (began.status === "error") return began;
		const settled = lifecycle.settled(began.value.id);
		const operation = settled === void 0 ? began.value : await settled;
		if (operation.phase === "pending") return {
			status: "error",
			code: "SUPERSEDED"
		};
		if (operation.phase === "succeeded") await refreshAfterSuccess();
		const issuedStatus = issued.value?.issuedStatus;
		return {
			status: "ok",
			value: {
				phase: operation.phase,
				operation,
				...issuedStatus === void 0 ? {} : { issuedStatus }
			}
		};
	}
	async function issueSubscribe(input) {
		const key = idempotencyKey();
		const response = await post(SUBSCRIBE_ROUTE, {
			...input,
			idempotency_key: key
		}, (body) => zSubscribeResponse.safeParse(body), key);
		if (response.status === "error") {
			if (matchesServerCode(response, REACTIVATION_CONFIRMATION_REQUIRED_SERVER_CODE)) return coded("REACTIVATION_CONFIRMATION_REQUIRED");
			return refusedWith(response, SUBSCRIPTION_QUOTE_STALE_SERVER_CODE) ? coded("QUOTE_STALE") : refusedWhilePending(response);
		}
		const { billing_op_id, status, payment_method_url } = response.value.data;
		if (status !== "needs_payment_method") return {
			status: "ok",
			value: { operationId: billing_op_id },
			issuedStatus: status
		};
		if (payment_method_url === void 0) return coded("MISSING_PAYMENT_METHOD_URL");
		return {
			status: "ok",
			value: {
				operationId: billing_op_id,
				actionUrl: payment_method_url
			},
			issuedStatus: status
		};
	}
	async function issueResubscribe() {
		const key = idempotencyKey();
		const response = await post(RESUBSCRIBE_ROUTE, { idempotency_key: key }, (body) => zResubscribeResponse.safeParse(body), key);
		if (response.status === "error") return mapServerCode(response, NOT_SCHEDULED_FOR_CANCELLATION_SERVER_CODE);
		return {
			status: "ok",
			value: { operationId: response.value.data.billing_op_id }
		};
	}
	async function issueCancel() {
		const key = idempotencyKey();
		const response = await post(CANCEL_SUBSCRIPTION_ROUTE, { idempotency_key: key }, (body) => zCancelSubscriptionResponse2.safeParse(body), key);
		if (response.status === "error") return mapServerCode(response, ALREADY_CANCELED_SERVER_CODE);
		return {
			status: "ok",
			value: { operationId: response.value.data.billing_op_id }
		};
	}
	const resubscribe = () => settle("subscription", issueResubscribe);
	async function subscribe(input) {
		const confirmationToken = dropEmpty(input.confirmation_token);
		const savedPaymentMethodId = dropEmpty(input.saved_payment_method_id);
		if (confirmationToken !== void 0 && savedPaymentMethodId !== void 0) return coded("CONFLICTING_PAYMENT_METHOD");
		const request = {
			...input,
			confirmation_token: confirmationToken,
			saved_payment_method_id: savedPaymentMethodId
		};
		if (!zSubscribeRequest.safeParse(request).success) return coded("INVALID_REQUEST");
		return settle("subscription", () => issueSubscribe(request));
	}
	async function previewSubscribe(input, options = {}) {
		const body = previewRequestBody(input);
		if (!zPreviewSubscribeRequest.safeParse(body).success) return coded("INVALID_REQUEST");
		const response = await readValidatedBillingResponse(transport, {
			method: "POST",
			route: PREVIEW_SUBSCRIBE_ROUTE,
			body,
			...options.signal === void 0 ? {} : { signal: options.signal },
			...options.timeoutMs === void 0 ? {} : { timeoutMs: options.timeoutMs }
		}, (raw) => PreviewSchema.safeParse(raw));
		return response.status === "error" ? response : {
			status: "ok",
			value: response.value.data
		};
	}
	async function openPaymentPortal(input) {
		const response = await post(PAYMENT_PORTAL_ROUTE, input.returnUrl === void 0 ? {} : { return_url: input.returnUrl }, (body) => zPaymentPortalResponse.safeParse(body));
		if (response.status === "error") return response;
		const url = validateActionUrl(response.value.data.url);
		if (url === void 0) return {
			status: "error",
			code: "MALFORMED_RESPONSE",
			httpStatus: response.value.httpStatus
		};
		return {
			status: "ok",
			value: { url }
		};
	}
	async function cancelOperation(operationId) {
		const response = await post(cancelOperationRoute(operationId), void 0, (body) => zCancelBillingOpResponse.safeParse(body));
		if (response.status === "error") {
			const refusal = CANCEL_REFUSAL_SERVER_CODES.find((code) => refusedWith(response, code));
			if (refusal === void 0) return response;
			lifecycle.wake();
			return {
				status: "not_canceled",
				code: refusal
			};
		}
		lifecycle.wake();
		return { status: response.value.data.status };
	}
	return {
		subscribe,
		previewSubscribe,
		resubscribe,
		cancelSubscription: () => settle("cancel", issueCancel),
		cancelOperation,
		openPaymentPortal
	};
}
// packages/account-core/src/core/billing/paymentCopy.ts
function declineDetailKey(reason) {
	switch (reason) {
		case "insufficient_funds": return "insufficientFundsDetail";
		case "expired_card": return "expiredCardDetail";
		case "incorrect_cvc": return "incorrectCvcDetail";
		case "authentication_required":
		case "authentication_failed":
		case "payment_not_completed": return "authenticationFailedDetail";
		case "processing_error": return "processingErrorDetail";
		case "card_declined":
		case "generic": return "paymentDeclinedDetail";
	}
}
// packages/account-core/src/core/billing/topup.ts
var TOPUP_ROUTE = "/billing/topup";
/**
* The hosted variant: a provider-hosted Checkout session with no operation to
* observe. The purchase happens on the returned page and the credits land
* through a webhook, so completion is the host's return plus a balance watch.
*/
var TOPUP_CHECKOUT_ROUTE = "/billing/topup/checkout";
/** A read the backend shapes as a POST: nothing is charged or reserved. */
var TOPUP_QUOTE_ROUTE = "/billing/topup/quote";
/** Pay once with a new card or an explicitly chosen saved card; an older backend answers 404. */
var INTERACTIVE_TOPUP_ROUTE = "/billing/topup/interactive";
/** The server-owned purchase a Cloud Continue opens and every in-page Pay goes through. */
var TOPUP_PURCHASES_ROUTE = "/billing/topup/purchases";
/** The server's own server code for an amount it will not sell. */
var INVALID_AMOUNT_SERVER_CODE = "INVALID_AMOUNT";
var TopupQuoteSchema = zTopupQuoteResponse.extend({
	amount_cents: wireCents,
	credits: wireCents,
	balance_after_credits: wireCents.optional()
});
/** The one coded error body this command acts on; every other code stays a `BillingFailure`. */
var NO_PAYMENT_METHOD_SERVER_CODE = "NO_PAYMENT_METHOD";
var INVALID_AMOUNT = {
	status: "error",
	code: "INVALID_AMOUNT"
};
var ABOVE_MAX = {
	...INVALID_AMOUNT,
	details: { reason: "above_max" }
};
var INVALID_RETURN_URL = {
	status: "error",
	code: "INVALID_RETURN_URL"
};
var NOT_AVAILABLE = {
	status: "error",
	code: "NOT_AVAILABLE"
};
function hostedCheckoutBody(input) {
	return {
		amount_cents: input.amountCents,
		return_url: input.returnUrl,
		...input.autoTopUp === void 0 ? {} : { auto_top_up: input.autoTopUp }
	};
}
function validateHostedCheckoutInput(input) {
	const parsed = zCreateTopupCheckoutRequest.safeParse(hostedCheckoutBody(input));
	if (parsed.success) return void 0;
	return new Set(parsed.error.issues.map((issue) => issue.path[0])).has("amount_cents") ? INVALID_AMOUNT : INVALID_RETURN_URL;
}
var SUPERSEDED = {
	status: "error",
	code: "SUPERSEDED"
};
var PURCHASE_NOT_FOUND_SERVER_CODE = "PURCHASE_NOT_FOUND";
function mapTopupAmountFailure(failure) {
	return matchesServerCode(failure, INVALID_AMOUNT_SERVER_CODE) && failure.details?.reason === "above_max" ? {
		...failure,
		code: "INVALID_AMOUNT"
	} : failure;
}
function commandFailure(failure) {
	if (matchesServerCode(failure, NO_PAYMENT_METHOD_SERVER_CODE)) return {
		status: "error",
		code: "NO_PAYMENT_METHOD",
		recoveryAction: "replace_payment_method"
	};
	if (failure.httpStatus === 404 && !matchesServerCode(failure, PURCHASE_NOT_FOUND_SERVER_CODE)) return NOT_AVAILABLE;
	return mapTopupAmountFailure(failure);
}
function purchaseStateOf(purchase) {
	return {
		purchaseId: purchase.purchase_id,
		status: purchase.status,
		...purchase.billing_op_id === void 0 ? {} : { billingOpId: purchase.billing_op_id }
	};
}
var TopupPurchaseSchema = zTopupPurchase.extend({ amount_cents: wireCents });
function createTopupCommand(options) {
	const { transport, lifecycle, capabilities, credits, idempotencyKey = () => crypto.randomUUID() } = options;
	async function issue(route, body, signal) {
		const response = await readValidatedBillingResponse(transport, {
			method: "POST",
			route,
			body,
			idempotencyKey: body.idempotency_key,
			...signal === void 0 ? {} : { signal }
		}, (raw) => zCreateTopupResponse.safeParse(raw));
		if (response.status === "error") return response;
		return {
			status: "ok",
			value: { operationId: response.value.data.billing_op_id }
		};
	}
	async function conclude(operation, baselineMicros) {
		if (!isTerminal(operation)) return SUPERSEDED;
		switch (operation.phase) {
			case "succeeded": {
				capabilities.invalidate();
				const after = await credits.read();
				return {
					status: "ok",
					operation,
					creditsReconciled: baselineMicros !== void 0 && after.status === "ok" && after.value.balance.amount_micros > baselineMicros
				};
			}
			case "failed": return {
				status: "declined",
				operation
			};
			case "timed_out":
			case "reconciliation_needed": return {
				status: "unsettled",
				operation
			};
			case "superseded": return SUPERSEDED;
		}
	}
	async function readTopupEligibility(signal) {
		const allowed = await capabilities.read(signal === void 0 ? {} : { signal });
		if (allowed.status === "error") return allowed;
		if (allowed.value.capabilities.can_top_up) return void 0;
		const denial = allowed.value.denials.can_top_up;
		return {
			status: "error",
			code: "ACCESS_DENIED",
			...denial === void 0 ? {} : { denial }
		};
	}
	async function purchase(route, body, signal) {
		const refused = await readTopupEligibility(signal);
		if (refused) return refused;
		const baseline = await credits.read();
		const baselineMicros = baseline.status === "ok" ? baseline.value.balance.amount_micros : void 0;
		let issueFailure;
		const began = await lifecycle.begin("topup", async () => {
			const issued = await issue(route, body, signal);
			if (issued.status === "error") issueFailure = commandFailure(issued);
			return issued;
		});
		if (began.status === "error") return issueFailure ?? began;
		const settled = lifecycle.settled(began.value.id);
		if (settled === void 0) return SUPERSEDED;
		return conclude(await settled, baselineMicros);
	}
	async function createTopupCheckout(input) {
		const { amountCents, signal } = input;
		if (!zCreateTopupRequest.safeParse({ amount_cents: amountCents }).success) return INVALID_AMOUNT;
		return purchase(TOPUP_ROUTE, {
			amount_cents: amountCents,
			idempotency_key: idempotencyKey()
		}, signal);
	}
	async function createInteractiveTopup(input) {
		const { amountCents, payment, signal } = input;
		const body = {
			amount_cents: amountCents,
			idempotency_key: input.idempotencyKey,
			..."confirmationToken" in payment ? {
				confirmation_token: payment.confirmationToken,
				return_url: payment.returnUrl
			} : { saved_payment_method_id: payment.savedPaymentMethodId },
			...input.autoTopUp === void 0 ? {} : { auto_top_up: input.autoTopUp },
			...input.purchaseId === void 0 ? {} : { purchase_id: input.purchaseId }
		};
		if (!zInteractiveTopupRequest.safeParse(body).success) return INVALID_AMOUNT;
		return purchase(INTERACTIVE_TOPUP_ROUTE, body, signal);
	}
	async function readPurchase(request) {
		const response = await readValidatedBillingResponse(transport, request, (raw) => TopupPurchaseSchema.safeParse(raw));
		if (response.status === "error") return mapTopupAmountFailure(response);
		return {
			status: "ok",
			value: purchaseStateOf(response.value.data)
		};
	}
	async function createTopupPurchase(input) {
		const body = {
			amount_cents: input.amountCents,
			...input.autoTopUp === void 0 ? {} : { auto_top_up: input.autoTopUp }
		};
		if (!zCreateTopupPurchaseRequest.safeParse(body).success) return INVALID_AMOUNT;
		return readPurchase({
			method: "POST",
			route: TOPUP_PURCHASES_ROUTE,
			body,
			...input.signal === void 0 ? {} : { signal: input.signal }
		});
	}
	function readTopupPurchase(purchaseId, signal) {
		return readPurchase({
			method: "GET",
			route: `${TOPUP_PURCHASES_ROUTE}/${encodeURIComponent(purchaseId)}`,
			...signal === void 0 ? {} : { signal }
		});
	}
	async function issueHostedCheckout(input) {
		const body = {
			...hostedCheckoutBody(input),
			idempotency_key: idempotencyKey()
		};
		const response = await readValidatedBillingResponse(transport, {
			method: "POST",
			route: TOPUP_CHECKOUT_ROUTE,
			body,
			idempotencyKey: body.idempotency_key,
			...input.signal === void 0 ? {} : { signal: input.signal }
		}, (raw) => zCreateTopupCheckoutResponse.safeParse(raw));
		if (response.status === "error") return response;
		const { data, httpStatus } = response.value;
		const url = validateActionUrl(data.checkout_url);
		if (url === void 0) return {
			status: "error",
			code: "MALFORMED_RESPONSE",
			httpStatus
		};
		return {
			status: "ok",
			value: {
				url,
				...data.session_id === void 0 ? {} : { sessionId: data.session_id }
			}
		};
	}
	async function createHostedTopupCheckout(input) {
		const invalid = validateHostedCheckoutInput(input);
		if (invalid) return invalid;
		const refused = await readTopupEligibility(input.signal);
		if (refused) return refused;
		const baseline = await credits.read();
		if (input.signal?.aborted) return {
			status: "error",
			code: "REQUEST_FAILED"
		};
		const maxCents = baseline.status === "ok" ? baseline.value.balance.max_topup_cents : void 0;
		if (maxCents !== void 0 && input.amountCents > maxCents) return ABOVE_MAX;
		const session = await issueHostedCheckout(input);
		if (session.status === "error") return session.httpStatus === 404 ? NOT_AVAILABLE : mapTopupAmountFailure(session);
		return {
			status: "ok",
			...session.value,
			...baseline.status === "ok" ? { baselineMicros: baseline.value.balance.amount_micros } : {}
		};
	}
	async function quoteTopup(input) {
		const { amountCents, signal } = input;
		if (!wireCents.positive().safeParse(amountCents).success) return INVALID_AMOUNT;
		const response = await readValidatedBillingResponse(transport, {
			method: "POST",
			route: TOPUP_QUOTE_ROUTE,
			body: { amount_cents: amountCents },
			...signal === void 0 ? {} : { signal }
		}, (raw) => TopupQuoteSchema.safeParse(raw));
		if (response.status === "error") {
			const amountFailure = mapTopupAmountFailure(response);
			if (amountFailure.code === "INVALID_AMOUNT") return amountFailure;
			if (matchesServerCode(response, INVALID_AMOUNT_SERVER_CODE)) return INVALID_AMOUNT;
			return response.httpStatus === 404 ? NOT_AVAILABLE : response;
		}
		const quote = response.value.data;
		return {
			status: "ok",
			value: {
				amountCents: quote.amount_cents,
				credits: quote.credits,
				expiresAt: quote.expires_at,
				...quote.payment_method_configuration_id === void 0 ? {} : { paymentMethodConfigurationId: quote.payment_method_configuration_id },
				...quote.balance_after_credits === void 0 || quote.runs_paused_after === void 0 ? {} : { balanceAfter: {
					credits: quote.balance_after_credits,
					runsPaused: quote.runs_paused_after
				} }
			}
		};
	}
	return {
		quoteTopup,
		createTopupCheckout,
		createInteractiveTopup,
		createHostedTopupCheckout,
		createTopupPurchase,
		readTopupPurchase
	};
}
// packages/billing-core/src/createBillingSdk.ts
function createBillingSdk(options) {
	const { session, resolveUrl, workspaceId, pointerStorage, hostedDestination, onTelemetry, fetchImpl } = options;
	const transport = createSessionBillingTransport({
		session,
		resolveUrl,
		workspaceId,
		...fetchImpl === void 0 ? {} : { fetchImpl }
	});
	const scopeSource = options.scopeSource ?? sessionBillingScopeSource(session);
	const status = createBillingStatusReader({
		transport,
		scopeSource
	});
	const credits = createCreditsReader({
		transport,
		scopeSource
	});
	const capabilities = createCapabilitiesReader({
		transport,
		scopeSource
	});
	const plans = createPlansReader({
		transport,
		scopeSource
	});
	const paymentMethods = createPaymentMethodsReader({
		transport,
		scopeSource
	});
	const events = createBillingEventsReader({
		transport,
		scopeSource
	});
	const lifecycle = createBillingOperationLifecycle({
		transport,
		scopeSource,
		statusReader: status,
		...pointerStorage === void 0 ? {} : { pointerStorage },
		hostedDestination,
		onTelemetry
	});
	return {
		lifecycle,
		status,
		credits,
		capabilities,
		plans,
		paymentMethods,
		events,
		topup: createTopupCommand({
			transport,
			lifecycle,
			capabilities,
			credits
		}),
		commands: createBillingCommands({
			transport,
			lifecycle,
			statusReader: status,
			capabilities,
			credits
		}),
		dispose: () => {
			lifecycle.dispose();
			status.dispose();
			credits.dispose();
			capabilities.dispose();
			plans.dispose();
			paymentMethods.dispose();
			events.dispose();
		}
	};
}
// src/platform/billing/subscription/composables/useBillingPlans.ts
var plans = ref([]);
var currentPlanSlug = ref(null);
var teamCreditStops = ref(null);
var subscriptionPaymentRecovery = ref(null);
var isLoading = ref(false);
var error = ref(null);
var fetchPromise = null;
var fetchPromiseScopeKey = null;
var adoptedScopeKey = null;
var errorScopeKey = null;
var isScopeWatcherInitialized = false;
var MAX_SCOPE_REISSUES = 4;
function billingScopeKey() {
	return `${useCurrentUser().resolvedUserInfo.value?.id ?? "anonymous"}:${useWorkspaceIdentity().activeWorkspaceId ?? "personal"}`;
}
function clearCatalog() {
	plans.value = [];
	currentPlanSlug.value = null;
	teamCreditStops.value = null;
	subscriptionPaymentRecovery.value = null;
	adoptedScopeKey = null;
	error.value = null;
	errorScopeKey = null;
}
function isAnonymousScope(scopeKey) {
	return scopeKey.startsWith("anonymous:");
}
function hasCatalogForScope(scopeKey) {
	return adoptedScopeKey === scopeKey && plans.value.length > 0;
}
function reportCatalogFallback(err, hasCachedPlans) {
	const hasTeamCreditStops = (teamCreditStops.value?.stops.length ?? 0) > 0;
	reportError(err, {
		surface: "billing",
		errorType: "cloud_billing_plan_catalog_fallback",
		tags: {
			failure_kind: "degraded",
			feature_area: "billing",
			has_cached_plans: hasCachedPlans,
			has_team_credit_stops: hasTeamCreditStops,
			operation: "load",
			outcome: hasCachedPlans ? "recovered" : "failed"
		},
		level: "warning",
		...sessionEndedReporting(err)
	});
}
function ensureScopeWatcher() {
	if (isScopeWatcherInitialized) return;
	isScopeWatcherInitialized = true;
	effectScope(true).run(() => watch(billingScopeKey, (scopeKey) => {
		if (adoptedScopeKey !== null && adoptedScopeKey !== scopeKey) clearCatalog();
		else if (errorScopeKey !== null && errorScopeKey !== scopeKey) {
			error.value = null;
			errorScopeKey = null;
		}
	}));
}
function useBillingPlans() {
	ensureScopeWatcher();
	function adopt(response, scopeKey) {
		if (!Array.isArray(response.plans)) throw new TypeError("Billing plans response did not contain a plan list");
		if (response.team_credit_stops != null && !Array.isArray(response.team_credit_stops.stops)) throw new TypeError("Billing plans response did not contain a team credit stop list");
		plans.value = response.plans;
		currentPlanSlug.value = response.current_plan_slug ?? null;
		teamCreditStops.value = response.team_credit_stops ?? null;
		const recovery = zSubscriptionPaymentRecovery.safeParse(response.subscription_payment_recovery);
		subscriptionPaymentRecovery.value = recovery.success ? recovery.data : null;
		adoptedScopeKey = scopeKey;
	}
	function fetchPlans(reissueCount = 0) {
		const scopeKey = billingScopeKey();
		if (fetchPromise && fetchPromiseScopeKey === scopeKey) return fetchPromise;
		if (adoptedScopeKey !== null && adoptedScopeKey !== scopeKey) clearCatalog();
		else if (errorScopeKey !== null && errorScopeKey !== scopeKey) {
			error.value = null;
			errorScopeKey = null;
		}
		const rail = useBillingReadRail();
		const priorError = error.value;
		isLoading.value = true;
		error.value = null;
		const reissueForCurrentScope = () => {
			const currentScope = billingScopeKey();
			if (errorScopeKey === currentScope) error.value = priorError;
			if (isAnonymousScope(currentScope)) return;
			if (currentScope === scopeKey) return;
			if (reissueCount >= MAX_SCOPE_REISSUES) {
				const exhaustion = new Error(t("subscription.plansLoadFailed"), { cause: {
					reissueCount,
					scopeKey: currentScope
				} });
				error.value ??= t("subscription.plansLoadFailed");
				errorScopeKey = currentScope;
				reportCatalogFallback(exhaustion, hasCatalogForScope(currentScope));
				return;
			}
			if (fetchPromise === request) {
				fetchPromise = null;
				fetchPromiseScopeKey = null;
			}
			return fetchPlans(reissueCount + 1);
		};
		const request = (rail ? readOnRail(rail.readPlans, "getBillingPlans") : billingApi.getBillingPlans()).then((response) => {
			if (fetchPromise !== request) return fetchPromise ?? void 0;
			if (response === void 0) return reissueForCurrentScope();
			else if (billingScopeKey() === scopeKey) adopt(response, scopeKey);
			else return reissueForCurrentScope();
		}).catch((err) => {
			if (fetchPromise !== request) return fetchPromise ?? void 0;
			if (billingScopeKey() !== scopeKey) return reissueForCurrentScope();
			error.value = err instanceof Error ? err.message : "Failed to fetch plans";
			errorScopeKey = scopeKey;
			reportCatalogFallback(err, hasCatalogForScope(scopeKey));
		}).finally(() => {
			if (fetchPromise !== request) return;
			isLoading.value = false;
			fetchPromise = null;
			fetchPromiseScopeKey = null;
		});
		fetchPromise = request;
		fetchPromiseScopeKey = scopeKey;
		return request;
	}
	const monthlyPlans = computed(() => plans.value.filter((p) => p.duration === "MONTHLY"));
	const annualPlans = computed(() => plans.value.filter((p) => p.duration === "ANNUAL"));
	function getPlanBySlug(slug) {
		return plans.value.find((p) => p.slug === slug);
	}
	function getPlansForTier(tier) {
		return plans.value.filter((p) => p.tier === tier);
	}
	const isCurrentPlan = (slug) => currentPlanSlug.value === slug;
	return {
		plans,
		currentPlanSlug,
		teamCreditStops,
		subscriptionPaymentRecovery,
		isLoading,
		error,
		monthlyPlans,
		annualPlans,
		fetchPlans,
		getPlanBySlug,
		getPlansForTier,
		isCurrentPlan
	};
}
// src/platform/billing/utils/billingFailureCategory.ts
var BillingFailureError = class extends Error {
	failure;
	constructor(message, failure) {
		super(message);
		this.failure = failure;
		this.name = "BillingFailureError";
	}
};
function describeBillingFailure(err) {
	return err instanceof BillingFailureError ? err.failure : { failure_category: categorizeBillingApiError(err) };
}
/**
* A `WorkspaceApiError` that names its category keeps it. Otherwise a
* `WorkspaceApiError`/`AuthStoreError` with no `status` never reached the
* backend (`network`); a `TypeError` naming fetch/network/load is what `fetch`
* throws for connectivity failures.
*/
function categorizeBillingApiError(err) {
	if (err instanceof BillingFailureError) return err.failure.failure_category;
	if (err instanceof WorkspaceApiError) {
		if (err.failureCategory) return err.failureCategory;
		return err.status === void 0 ? "network" : "api_rejected";
	}
	if (err instanceof AuthStoreError) return err.status === void 0 ? "network" : "api_rejected";
	if (err instanceof TypeError && /fetch|network|load failed/i.test(err.message)) return "network";
	return "unknown";
}
// src/platform/billing/utils/billingPortalTelemetry.ts
var PORTAL_TAB_BLOCKED = {
	failure_category: "redirect",
	error_code: "payment_popup_blocked"
};
/** Only the latest portal trip waits for a return, so one return is reported once. */
var stopWatchingForReturn;
/** Reports one trip to the provider's portal, which opens in its own tab. */
function createBillingPortalReporter(telemetry, target) {
	const client = (billingClient) => billingClient ? { billing_client: billingClient } : {};
	function failed(failure, billingClient) {
		telemetry?.trackBillingEvent({
			operation: "portal",
			stage: "failed",
			outcome: "failure",
			target,
			...client(billingClient),
			...failure
		});
	}
	return {
		/** Also reports the first return to this tab after the portal opened. */
		opened(billingClient) {
			telemetry?.trackBillingEvent({
				operation: "portal",
				stage: "opened",
				outcome: "pending",
				target,
				...client(billingClient)
			});
			stopWatchingForReturn?.();
			const stopWatching = registerRefreshOnReturn(async () => {
				stopWatching();
				telemetry?.trackBillingEvent({
					operation: "portal",
					stage: "returned",
					outcome: "pending",
					target,
					...client(billingClient)
				});
			});
			stopWatchingForReturn = stopWatching;
		},
		blocked(billingClient) {
			failed(PORTAL_TAB_BLOCKED, billingClient);
		},
		failed(error, billingClient) {
			failed(describeBillingFailure(error), billingClient);
		}
	};
}
// src/platform/billing/billingAccountRefresh.ts
var latest;
async function refreshCapabilities() {
	const scope = effectScope(true);
	try {
		await scope.run(useBillingCapabilities)?.refresh();
	} finally {
		scope.stop();
	}
}
/** Re-reads plan, balance and capabilities once for `returned`, the return to this tab, however many listeners saw it. */
function refreshBillingAccount(returned) {
	if (latest?.returned !== returned) latest = {
		returned,
		read: Promise.allSettled([refreshBilling("account"), refreshCapabilities()])
	};
	return latest.read;
}
// packages/billing-contract/src/entryFields.ts
/**
* The query shape of an entry URL, in one table so the builder and the parser
* cannot drift apart: a field is written and read under the same name, and a
* value that fails the shared charset reports the same code on both sides.
* The one exception is `promo`: the parser carries an unreadable one apart
* rather than refusing the link, because it only prefills a field.
*/
/** Names are provisional; see `contract.ts`. */
var ENTRY_PARAM_PRODUCT = "product";
var ENTRY_PARAM_RETURN_TO = "return_to";
/** Also what a return URL names the billed workspace under. */
var ENTRY_PARAM_WORKSPACE = "workspace";
/** The unfinished operation a checkout link resumes. */
var ENTRY_PARAM_OPERATION = "operation";
/** Outside the table below: a source off the shared list is dropped, never an error. */
var ENTRY_PARAM_SOURCE = "source";
var OPTIONAL_ENTRY_FIELDS = [
	{
		key: "plan",
		param: "plan",
		code: "INVALID_PLAN"
	},
	{
		key: "correlationId",
		param: "correlation_id",
		code: "INVALID_CORRELATION_ID"
	},
	{
		key: "workspaceId",
		param: ENTRY_PARAM_WORKSPACE,
		code: "INVALID_WORKSPACE_ID"
	},
	{
		key: "teamCreditStopId",
		param: "team_credit_stop_id",
		code: "INVALID_TEAM_CREDIT_STOP_ID"
	},
	(
	/** Prefills checkout's promo field; billing applies it on the customer's Apply, or on load under `billing_web_promo_auto_apply`. */
	{
		key: "promotionCode",
		param: "promo",
		code: "INVALID_PROMOTION_CODE"
	}),
	(
	/** An unfinished operation checkout resumes instead of whatever the status reports pending. */
	{
		key: "operationId",
		param: ENTRY_PARAM_OPERATION,
		code: "INVALID_OPERATION_ID"
	}),
	(
	/** The server-owned purchase a top-up pays; every Pay on the page goes through it. */
	{
		key: "purchaseId",
		param: "purchase",
		code: "INVALID_PURCHASE_ID"
	})
];
/**
* The credit amount a top-up link asks for, in whole cents. It is the
* customer's chosen quantity, not a price: billing quotes the credits it
* buys from the server.
*/
var ENTRY_PARAM_AMOUNT = "amount_cents";
/** At most $9,999,999.99; the server applies its own limits on top. */
var MAX_AMOUNT_CENTS = 999999999;
function isEntryAmountCents(value) {
	return Number.isInteger(value) && value > 0 && value <= MAX_AMOUNT_CENTS;
}
var AUTO_TOP_UP_PARAMS = {
	thresholdCredits: "auto_top_up_threshold_credits",
	targetCredits: "auto_top_up_target_credits",
	monthlyBudgetCents: "auto_top_up_monthly_budget_cents"
};
function isEntryAutoTopUp(value) {
	return isEntryAmountCents(value.thresholdCredits) && isEntryAmountCents(value.targetCredits) && (value.monthlyBudgetCents === void 0 || isEntryAmountCents(value.monthlyBudgetCents));
}
function writeEntryAutoTopUp(params, value) {
	params.set(AUTO_TOP_UP_PARAMS.thresholdCredits, String(value.thresholdCredits));
	params.set(AUTO_TOP_UP_PARAMS.targetCredits, String(value.targetCredits));
	if (value.monthlyBudgetCents !== void 0) params.set(AUTO_TOP_UP_PARAMS.monthlyBudgetCents, String(value.monthlyBudgetCents));
}
// packages/billing-contract/src/url.ts
/**
* The one place a string becomes a `URL` in this package. Every entry point
* here takes input that arrived over a URL bar, so a parse failure is a value
* to branch on rather than an exception each caller has to remember to catch.
*/
function parseUrl(value, base) {
	try {
		return new URL(value instanceof URL ? value.href : value, base);
	} catch {
		return;
	}
}
// packages/billing-contract/src/returnTargets.ts
var RETURN_TARGETS = [
	"comfyui_workspace",
	"comfyui_credits",
	"platform_account",
	"platform_billing"
];
var RETURN_TARGET_DESTINATIONS = {
	comfyui_workspace: {
		production: "https://cloud.comfy.org/",
		staging: "https://stagingcloud.comfy.org/",
		test: "https://testcloud.comfy.org/"
	},
	comfyui_credits: {
		production: "https://cloud.comfy.org/?settings=plan-credits",
		staging: "https://stagingcloud.comfy.org/?settings=plan-credits",
		test: "https://testcloud.comfy.org/?settings=plan-credits"
	},
	platform_account: {
		production: "https://platform.comfy.org/",
		staging: "https://stagingplatform.comfy.org/",
		test: "https://testplatform.comfy.org/"
	},
	platform_billing: {
		production: "https://platform.comfy.org/profile/billing",
		staging: "https://stagingplatform.comfy.org/profile/billing",
		test: "https://testplatform.comfy.org/profile/billing"
	}
};
function isReturnTarget(value) {
	return RETURN_TARGETS.some((target) => target === value);
}
/**
* Undefined for an identifier outside the registry, and for a registered
* target that has no destination in the requested environment. Each call
* returns a fresh `URL` so a caller can append to it without editing the
* registry.
*/
function resolveReturnTarget(target, environment) {
	if (!isReturnTarget(target)) return void 0;
	const destination = RETURN_TARGET_DESTINATIONS[target][environment];
	return destination === void 0 ? void 0 : parseUrl(destination);
}
// packages/billing-contract/src/entryUrl.ts
var LOCAL_HOSTNAMES = /* @__PURE__ */ new Set([
	"localhost",
	"127.0.0.1",
	"[::1]"
]);
function billingOriginHref(origin) {
	const url = parseUrl(origin);
	if (!url || url.username || url.password) return void 0;
	if (url.protocol === "https:") return url.origin;
	if (url.protocol === "http:" && LOCAL_HOSTNAMES.has(url.hostname)) return url.origin;
}
function invalidIdentifierCode(values) {
	for (const field of OPTIONAL_ENTRY_FIELDS) {
		const value = values[field.key];
		if (value !== void 0 && !isContractIdentifier(value)) return field.code;
	}
}
function buildBillingEntryUrl(input) {
	const origin = billingOriginHref(input.billingOrigin);
	if (origin === void 0) return {
		status: "error",
		code: "INVALID_ORIGIN"
	};
	if (!isReturnTarget(input.returnTo)) return {
		status: "error",
		code: "UNKNOWN_RETURN_TARGET"
	};
	const invalid = invalidIdentifierCode(input);
	if (invalid !== void 0) return {
		status: "error",
		code: invalid
	};
	const { amountCents } = input;
	if (amountCents !== void 0 && !isEntryAmountCents(amountCents)) return {
		status: "error",
		code: "INVALID_AMOUNT"
	};
	const { autoTopUp } = input;
	if (autoTopUp !== void 0 && !isEntryAutoTopUp(autoTopUp)) return {
		status: "error",
		code: "INVALID_AUTO_TOP_UP"
	};
	const url = new URL(billingIntentPath(input.intent), origin);
	url.searchParams.set(ENTRY_PARAM_PRODUCT, input.product);
	url.searchParams.set(ENTRY_PARAM_RETURN_TO, input.returnTo);
	for (const field of OPTIONAL_ENTRY_FIELDS) {
		const value = input[field.key];
		if (value !== void 0) url.searchParams.set(field.param, value);
	}
	if (isBillingSource(input.source)) url.searchParams.set(ENTRY_PARAM_SOURCE, input.source);
	if (amountCents !== void 0) url.searchParams.set(ENTRY_PARAM_AMOUNT, String(amountCents));
	if (autoTopUp !== void 0) writeEntryAutoTopUp(url.searchParams, autoTopUp);
	return {
		status: "ok",
		url
	};
}
// src/platform/billing/hostedBillingRoutes.ts
var PROVIDER = { kind: "provider" };
var PRODUCT = "comfyui";
var RETURN_TO = "comfyui_workspace";
var BILLING_ENVIRONMENT_BY_DEPLOY_ENV = {
	"prod-v2": "production",
	"stg-v2": "staging",
	"test-v2": "test"
};
function hostnameOf(url) {
	try {
		return new URL(url).hostname;
	} catch {
		return;
	}
}
/**
* The family the session was minted against, not the label on this build: a
* developer running the frontend locally still talks to a deployed backend,
* so the cloud base URL classifies the trip and `window.location` cannot. A
* base URL that will not parse classifies nothing, so it fails closed like any
* other unresolved environment rather than throwing through the caller.
*/
function hostBillingEnvironment(cloudBaseUrl = getComfyCloudBaseUrl()) {
	const hostname = hostnameOf(cloudBaseUrl);
	if (hostname === void 0) return void 0;
	const deployEnv = resolveDeployEnv(hostname);
	return deployEnv === void 0 ? void 0 : BILLING_ENVIRONMENT_BY_DEPLOY_ENV[deployEnv];
}
/**
* Re-bases a contract route under the configured billing-web path, which the
* builder drops because an entry URL is only ever routing input. A prefixed
* deployment (`https://host/billing/`) serves `/v1/<intent>` beneath its own
* prefix, so the origin alone would point at nothing.
*/
function underBase(base, entry) {
	const prefix = base.pathname.replace(/\/$/, "");
	return new URL(`${prefix}${entry.pathname}${entry.search}`, base.origin);
}
function hostedBillingRoute(destination, intent, fields = {}, billingWebBase = getBillingWebUrl(), environment = hostBillingEnvironment()) {
	if (destination !== "billing_web" || !billingWebBase) return PROVIDER;
	if (!environment || !resolveReturnTarget(RETURN_TO, environment)) return PROVIDER;
	const entry = buildBillingEntryUrl({
		...fields,
		billingOrigin: billingWebBase,
		intent,
		product: PRODUCT,
		returnTo: RETURN_TO
	});
	return entry.status === "ok" ? {
		kind: "billing_web",
		url: underBase(billingWebBase, entry.url)
	} : PROVIDER;
}
// src/platform/billing/openHostedBillingTab.ts
var stopReturnRefresh = null;
var stopOperationWatch = null;
function disarmHostedBillingReturnRefresh() {
	stopReturnRefresh?.();
	stopReturnRefresh = null;
	stopOperationWatch?.();
	stopOperationWatch = null;
}
var OPERATION_INTENTS = /* @__PURE__ */ new Set(["checkout", "subscription"]);
var OPERATION_POLL_MS = 4e3;
var OPERATION_WATCH_MS = 9e5;
/**
* A payment billing-web takes never pushes back to this tab, but a status read
* resumes the operation the server reports pending, and that operation then
* polls itself and shows the same progress and outcome toasts the embedded
* checkout shows. This reads until one is found, for the workspace the tab
* was opened for only. A read still in flight skips the tick, and a failed
* read waits for the next one.
*/
function watchForHostedOperation(readOperation, workspaceId) {
	const workspaceStore = useWorkspaceIdentity();
	const startedAt = Date.now();
	let reading = false;
	const timer = setInterval(() => {
		if (Date.now() - startedAt >= OPERATION_WATCH_MS || (workspaceStore.activeWorkspaceId ?? void 0) !== workspaceId) {
			clearInterval(timer);
			return;
		}
		if (reading) return;
		reading = true;
		readOperation().then((found) => {
			if (found) clearInterval(timer);
		}).catch(() => void 0).finally(() => {
			reading = false;
		});
	}, OPERATION_POLL_MS);
	return () => clearInterval(timer);
}
function armReturnRefresh(intent, workspaceId) {
	disarmHostedBillingReturnRefresh();
	stopReturnRefresh = registerRefreshOnReturn(refreshBillingAccount);
	if (OPERATION_INTENTS.has(intent)) stopOperationWatch = watchForHostedOperation(readCheckoutOperation, workspaceId);
}
/**
* Opens `intent` in a hosted billing tab carrying the active workspace, and
* arms the same-state refresh for when the customer comes back. Reports
* `unavailable` when the destination isn't billing_web and `blocked` when the
* browser refused the tab.
*/
function openHostedBillingTabOutcome(intent, options = {}) {
	const { flags } = useFeatureFlags();
	const workspaceId = useWorkspaceIdentity().activeWorkspaceId ?? void 0;
	const correlationId = options.journeyId ?? createJourneyId();
	const route = hostedBillingRoute(flags.hostedBillingDestination, intent, {
		plan: options.plan,
		teamCreditStopId: options.teamCreditStopId,
		workspaceId,
		correlationId,
		source: options.source
	});
	if (route.kind !== "billing_web") return "unavailable";
	const tab = reserveBillingTab();
	tab?.navigate(route.url.href);
	const result = tab ? "opened" : "blocked";
	useTelemetry()?.trackBillingEvent({
		operation: "web_handoff",
		stage: "opened",
		outcome: "pending",
		intent,
		result,
		payment_intent_source: options.source,
		correlation_id: correlationId
	});
	if (result === "opened") armReturnRefresh(intent, workspaceId);
	return result;
}
/**
* {@link openHostedBillingTabOutcome} for callers whose fallback is the same
* whether the destination isn't billing_web or the tab was blocked.
*/
function openHostedBillingTab(intent, options = {}) {
	return openHostedBillingTabOutcome(intent, options) === "opened";
}
// src/platform/billing/customerAttention.ts
/** The poller's rule for which operation a dialog must show instead of its first step. */
function needsCustomerAttention(operation) {
	return operation.status === "reconciliation_needed" || operation.status === "pending" && (operation.actionUrl !== null || isBlockedOnCustomerPhase(operation.phase) || operation.authenticationState === "requires_action" || operation.authenticationState === "failed_retryable");
}
/**
* A checkout parked on a card with no verification link to offer is a state the customer
* leaves by subscribing again, not a payment in flight, so no surface may
* describe it as one. A served link turns it back into a verification ask.
*/
function isParkedCheckout(operation) {
	return operation.phase === "awaiting_payment_method" && (!operation.actionUrl || operation.actionUrl === operation.paymentMethodUrl);
}
function progressToastKind(operation) {
	if (operation.actionUrl) return "action";
	if (isParkedCheckout(operation)) return void 0;
	return "processing";
}
/**
* This store's surface offers the hosted link beside the embedded challenge,
* and its challenge exists only while it holds the client secret. Rows that
* intentionally differ from the SDK's `pendingOperationActionHold`:
* - embedded with only an `action_url`: acts here, where the link is shown
*   beside the challenge; the SDK's embedded surface never opens it.
* - embedded checkout off with a retryable failure: waits here, where
*   `authentication_state` is never read; the SDK's hosted surface shows the
*   decline.
*/
function legacyOperationActionHold(operation, holdsClientSecret) {
	return {
		authenticationState: operation.authenticationState,
		offersHostedPage: operation.actionUrl !== null,
		...holdsClientSecret && { challenge: operation.isAuthenticating ? "in_progress" : "required" }
	};
}
// src/platform/workspace/ports/workspaceSession.ts
function useWorkspaceSession() {
	return useWorkspaceAuthStore();
}
// src/platform/billing/sdk/safeInt64.ts
/**
* The generated zod schemas coerce every int64 to `bigint` and accept the
* whole signed range, while the generated types the host reads through say
* `number`. `Number()` on a value past 2^53 rounds silently, so a value the
* host cannot hold exactly is refused rather than reshaped: the read then
* fails as malformed, the way a body the core cannot decode does.
*/
var MAX_SAFE = BigInt(Number.MAX_SAFE_INTEGER);
function asSafeNumber(value) {
	return value >= -MAX_SAFE && value <= MAX_SAFE ? Number(value) : void 0;
}
// src/platform/billing/sdk/billingBalanceView.ts
function projectTopupBound(rawCents, rawCredits) {
	if (rawCents === void 0) return {};
	const cents = asSafeNumber(rawCents);
	if (cents === void 0) return {};
	if (rawCredits === void 0) return { cents };
	const credits = asSafeNumber(rawCredits);
	return credits === void 0 ? {} : {
		cents,
		credits
	};
}
/** The SDK's decoded balance in the host's shape, dropping a top-up bound a number cannot hold exactly. */
function projectBillingBalance({ max_topup_cents, max_topup_credits, min_topup_cents, min_topup_credits, ...balance }) {
	const max = projectTopupBound(max_topup_cents, max_topup_credits);
	const min = projectTopupBound(min_topup_cents, min_topup_credits);
	return {
		...balance,
		...max.cents !== void 0 && { max_topup_cents: max.cents },
		...max.credits !== void 0 && { max_topup_credits: max.credits },
		...min.cents !== void 0 && { min_topup_cents: min.cents },
		...min.credits !== void 0 && { min_topup_credits: min.credits }
	};
}
// src/platform/billing/sdk/billingCapabilitiesView.ts
/**
* The SDK's cached capabilities snapshot in the shape the capabilities
* composable already holds: the scope it was resolved for and the instant the
* SDK stops serving it, which is the instant the composable would refetch.
*/
function projectBillingCapabilities(snapshot) {
	return {
		...snapshot.autoTopUpEnabled === void 0 ? {} : { auto_top_up_enabled: snapshot.autoTopUpEnabled },
		...snapshot.autoTopUpMemberView === void 0 ? {} : { auto_top_up_member_view: snapshot.autoTopUpMemberView },
		...snapshot.autoTopUpSetup === void 0 ? {} : { auto_top_up_setup: snapshot.autoTopUpSetup },
		...snapshot.billingNoticeAudience === void 0 ? {} : { billing_notice_audience: snapshot.billingNoticeAudience },
		capabilities: snapshot.capabilities,
		denied_reasons: snapshot.denials,
		...snapshot.endingNoticeStartsAt === void 0 ? {} : { ending_notice_starts_at: snapshot.endingNoticeStartsAt },
		expires_at: new Date(snapshot.freshUntil).toISOString(),
		resolved_for: {
			user_id: snapshot.scope.userId,
			workspace_id: snapshot.scope.workspaceId
		},
		revision: snapshot.revision,
		rollout_defaults_applied: snapshot.rolloutDefaultsApplied,
		...snapshot.planKind === void 0 ? {} : { plan_kind: snapshot.planKind },
		...snapshot.hasParkedBillingOperation === void 0 ? {} : { has_parked_billing_operation: snapshot.hasParkedBillingOperation },
		...snapshot.paymentRecoveryAvailable === void 0 ? {} : { payment_recovery_available: snapshot.paymentRecoveryAvailable }
	};
}
// src/platform/billing/sdk/billingPlansView.ts
/**
* The generated zod schema coerces every int64 in the catalog to `bigint` —
* prices, credits, seat caps, the credit-stop ladder — while the generated
* type the pricing surfaces read them through says `number`. Each is read
* back as a number when a number holds it exactly; one that does not fails
* the whole projection, so a catalog is never published with a rounded price.
* Nothing is filtered, ranked or priced here.
*/
/** An absent grant stays absent; one a number cannot hold exactly fails the plan. */
function projectCredits(raw) {
	if (raw === void 0) return {};
	const credits = asSafeNumber(raw);
	return credits === void 0 ? void 0 : { credits };
}
function projectListPrice(raw) {
	if (raw === void 0) return {};
	const list_price_cents = asSafeNumber(raw);
	return list_price_cents === void 0 ? void 0 : { list_price_cents };
}
function projectFeatureItem({ params, ...item }) {
	if (params === void 0) return item;
	const count = asSafeNumber(params.count);
	return count === void 0 ? item : {
		...item,
		params: { count }
	};
}
function projectFeatureItems(raw) {
	if (raw === void 0) return {};
	return { feature_items: raw.map(projectFeatureItem) };
}
function projectPlan({ credits: rawCredits, feature_items: rawFeatureItems, list_price_cents: rawListPrice, ...plan }) {
	const credits = projectCredits(rawCredits);
	const listPrice = projectListPrice(rawListPrice);
	const featureItems = projectFeatureItems(rawFeatureItems);
	const credits_cents = asSafeNumber(plan.credits_cents);
	const max_seats = asSafeNumber(plan.max_seats);
	const price_cents = asSafeNumber(plan.price_cents);
	const total_cost_cents = asSafeNumber(plan.seat_summary.total_cost_cents);
	const total_credits_cents = asSafeNumber(plan.seat_summary.total_credits_cents);
	if (credits === void 0 || listPrice === void 0 || credits_cents === void 0 || max_seats === void 0 || price_cents === void 0 || total_cost_cents === void 0 || total_credits_cents === void 0) return void 0;
	return {
		...plan,
		...credits,
		...listPrice,
		...featureItems,
		credits_cents,
		max_seats,
		price_cents,
		seat_summary: {
			seat_count: plan.seat_summary.seat_count,
			total_cost_cents,
			total_credits_cents
		}
	};
}
function projectStopPrice(price) {
	const list_price_cents = asSafeNumber(price.list_price_cents);
	const price_cents = asSafeNumber(price.price_cents);
	const period_charge_cents = asSafeNumber(price.period_charge_cents);
	if (list_price_cents === void 0 || price_cents === void 0 || period_charge_cents === void 0) return void 0;
	return {
		...price,
		list_price_cents,
		price_cents,
		period_charge_cents
	};
}
function projectStop(stop) {
	const credits = asSafeNumber(stop.credits);
	const monthly = projectStopPrice(stop.monthly);
	const yearly = projectStopPrice(stop.yearly);
	if (credits === void 0 || monthly === void 0 || yearly === void 0) return void 0;
	return {
		id: stop.id,
		credits,
		monthly,
		yearly
	};
}
function projectAll(items, project) {
	const projected = [];
	for (const item of items) {
		const result = project(item);
		if (result === void 0) return void 0;
		projected.push(result);
	}
	return projected;
}
/**
* The SDK's decoded catalog in the shape the host's plan state holds, or
* undefined when a value in it cannot be held exactly.
*/
function projectBillingPlans(data) {
	const { team_credit_stops, ...rest } = data;
	const plans = projectAll(data.plans, projectPlan);
	if (plans === void 0) return void 0;
	if (team_credit_stops === void 0) return {
		...rest,
		plans
	};
	const stops = projectAll(team_credit_stops.stops, projectStop);
	if (stops === void 0) return void 0;
	return {
		...rest,
		plans,
		team_credit_stops: {
			default_stop_index: team_credit_stops.default_stop_index,
			stops
		}
	};
}
// src/platform/billing/sdk/billingStatusView.ts
/**
* The credit stop's two int64 fields — a monthly credit count and a monthly
* USD commitment — read back as the numbers the host holds; undefined when
* either is past what a number can hold exactly.
*/
function projectCreditStop(stop) {
	const credits_monthly = asSafeNumber(stop.credits_monthly);
	const stop_usd = asSafeNumber(stop.stop_usd);
	if (credits_monthly === void 0 || stop_usd === void 0) return void 0;
	return {
		id: stop.id,
		credits_monthly,
		stop_usd
	};
}
function projectRenewalInvoice(invoice) {
	const amount_due = asSafeNumber(invoice.amount_due);
	if (amount_due === void 0) return void 0;
	return {
		...invoice,
		amount_due
	};
}
function projectPeriodCreditGrant({ credits: rawCredits, ...grant }) {
	if (rawCredits === void 0) return grant;
	const credits = asSafeNumber(rawCredits);
	return credits === void 0 ? void 0 : {
		...grant,
		credits
	};
}
function projectNextCharge({ amount: rawAmount, ...charge }) {
	const amount = asSafeNumber(rawAmount);
	return amount === void 0 ? void 0 : {
		...charge,
		amount
	};
}
/**
* The SDK's decoded status in the shape the host's billing state holds, or
* undefined when a value in it cannot be held exactly — a read the caller
* reports as malformed rather than publishes rounded.
*/
function projectBillingStatus(status) {
	const { team_credit_stop, scheduled_change, renewal_invoice, period_credit_grant, next_charge, ...rest } = status;
	const stop = team_credit_stop === null ? null : projectCreditStop(team_credit_stop);
	if (stop === void 0) return void 0;
	const scheduledStop = scheduled_change === null || scheduled_change.team_credit_stop === null ? null : projectCreditStop(scheduled_change.team_credit_stop);
	if (scheduledStop === void 0) return void 0;
	const invoice = renewal_invoice === void 0 ? void 0 : projectRenewalInvoice(renewal_invoice);
	const grant = period_credit_grant === void 0 ? void 0 : projectPeriodCreditGrant(period_credit_grant);
	const nextCharge = next_charge === null || next_charge === void 0 ? next_charge : projectNextCharge(next_charge) ?? null;
	return {
		...rest,
		...invoice && { renewal_invoice: invoice },
		...grant && { period_credit_grant: grant },
		...nextCharge !== void 0 && { next_charge: nextCharge },
		team_credit_stop: stop,
		scheduled_change: scheduled_change === null ? null : {
			...scheduled_change,
			team_credit_stop: scheduledStop
		}
	};
}
// src/platform/billing/sdk/topupOperationView.ts
function declineDetail(reason) {
	return t(`billingOperation.${declineDetailKey(reason)}`);
}
function projectTopupOperation(state) {
	if (state.kind !== "topup") return void 0;
	if (state.phase === "reconciliation_needed") return {
		opId: state.id,
		status: "reconciliation_needed",
		actionUrl: null,
		phase: null,
		authenticationState: "reconciliation_needed",
		isAuthenticating: false,
		canRetryAuthentication: false,
		errorMessage: null
	};
	if (state.phase !== "pending") return void 0;
	const authenticationState = state.authenticationState ?? null;
	return {
		opId: state.id,
		status: "pending",
		actionUrl: state.actionUrl ?? null,
		phase: state.serverPhase ?? null,
		authenticationState,
		authenticationDeadline: state.authenticationDeadline,
		isAuthenticating: state.challenge?.status === "in_progress",
		canRetryAuthentication: state.challenge?.status === "required",
		errorMessage: authenticationState === "failed_retryable" ? declineDetail(state.declineReason ?? "authentication_failed") : null
	};
}
/**
* A purchase the SDK settled without crediting, as the response the dialog
* handles, carrying the terminal its status cannot: the decline reason, or
* that this tab stopped watching, or that support must reconcile it.
*/
var UncreditedTopupResponse = class {
	billing_op_id;
	status;
	amount_cents;
	terminal;
	topup_id = "";
	constructor(billing_op_id, status, amount_cents, terminal) {
		this.billing_op_id = billing_op_id;
		this.status = status;
		this.amount_cents = amount_cents;
		this.terminal = terminal;
	}
};
function topupFailureError(failure) {
	if (failure.code === "OPERATION_ALREADY_PENDING") return new WorkspaceApiError(t("billingOperation.topupAlreadyPendingDetail"), void 0, failure.code, "stale_operation");
	const serverCode = "serverCode" in failure ? failure.serverCode : void 0;
	const serverMessage = "serverMessage" in failure ? failure.serverMessage : void 0;
	return new WorkspaceApiError(serverMessage ?? t("credits.topUp.unknownError"), "httpStatus" in failure ? failure.httpStatus : void 0, failure.code === "INVALID_AMOUNT" || serverCode === void 0 ? failure.code : unwrapServerCode(serverCode), topupFailureCategory(failure), void 0, "retryAfterSeconds" in failure ? failure.retryAfterSeconds : void 0, "details" in failure ? failure.details : void 0);
}
function topupFailureCategory(failure) {
	switch (failure.code) {
		case "REQUEST_FAILED": return failure.httpStatus === void 0 ? "network" : "api_rejected";
		case "SUPERSEDED": return "stale_operation";
		case "INVALID_AMOUNT":
		case "INVALID_RETURN_URL": return "validation";
		default: return "api_rejected";
	}
}
/**
* A settled result as the response the dialog handles today. `unsettled` is
* the pending response: the server may still settle it, and the operation
* stays visible through `projectTopupOperation`. `topup_id` is not surfaced
* by the SDK and nothing reads it.
*/
function projectTopupResult(result, amountCents) {
	switch (result.status) {
		case "ok": return {
			billing_op_id: result.operation.id,
			topup_id: "",
			status: "completed",
			amount_cents: amountCents
		};
		case "declined": return new UncreditedTopupResponse(result.operation.id, "failed", amountCents, {
			stage: "failed",
			outcome: "failure",
			failure_category: "provider_decline",
			decline_reason: result.operation.declineReason
		});
		case "unsettled": return new UncreditedTopupResponse(result.operation.id, "pending", amountCents, result.operation.phase === "timed_out" ? {
			stage: "timeout",
			outcome: "failure",
			failure_category: "poll_timeout"
		} : {
			stage: "failed",
			outcome: "failure",
			failure_category: "reconciliation_needed"
		});
		case "error": throw topupFailureError(result);
	}
}
/** The hosted Checkout session, or the failure as the error the dialog handles. */
function projectHostedTopupCheckoutResult(result) {
	if (result.status !== "ok") throw topupFailureError(result);
	return result.sessionId === void 0 ? { url: result.url } : {
		url: result.url,
		sessionId: result.sessionId
	};
}
// src/platform/billing/sdk/operationRecordView.ts
/**
* `actionUrl` is validated here for the same reason the legacy store validates
* it at registration: the surfaces that read this record hand the URL to
* `window.open`.
*
* `superseded` has no counterpart in the legacy record: the scope moved on
* under the operation, so there is nothing for this workspace's surfaces to
* read — the same outcome `readOnRail` gives a superseded read.
*/
function projectOperationRecord(state) {
	if (state.phase === "superseded") return void 0;
	const identity = {
		opId: state.id,
		kind: state.kind,
		workspaceId: state.scope.workspaceId
	};
	if (state.phase !== "pending") return {
		...identity,
		status: state.phase === "timed_out" ? "timeout" : state.phase,
		actionUrl: null,
		phase: null,
		authenticationState: state.phase === "reconciliation_needed" ? "reconciliation_needed" : null,
		isAuthenticating: false,
		canRetryAuthentication: false,
		errorMessage: null,
		cancelable: false
	};
	return {
		...identity,
		status: "pending",
		actionUrl: validateActionUrl(state.actionUrl) ?? null,
		phase: state.serverPhase ?? null,
		authenticationState: state.authenticationState ?? null,
		isAuthenticating: state.challenge?.status === "in_progress",
		canRetryAuthentication: state.challenge?.status === "required",
		errorMessage: state.authenticationState === "failed_retryable" ? declineDetail(state.declineReason ?? "authentication_failed") : null,
		cancelable: state.cancelable === true
	};
}
// src/platform/billing/sdk/subscriptionOperationView.ts
/** The lifecycle drove the operation to a failed terminal and reported it; a refused attempt stays a plain `WorkspaceApiError` for the caller to report. */
var SettledOperationError = class extends WorkspaceApiError {
	billingOpId;
	constructor(message, phase, billingOpId, failureCategory) {
		super(message, void 0, phase, failureCategory);
		this.billingOpId = billingOpId;
		this.name = "SettledOperationError";
	}
};
/** The client a subscription action issued now runs on: the rail while its routes serve, else the legacy call. */
function billingClientOf(rail) {
	return rail?.subscriptionRouteAvailable ? "sdk" : "legacy";
}
var UNAVAILABLE = { status: "unavailable" };
var OBSERVED = {
	status: "ok",
	value: { operationObserved: true }
};
var ALREADY_HELD = {
	status: "ok",
	value: { operationObserved: false }
};
/**
* The failure as the adapter's own error. `serverCode` lands where the
* adapter already keeps `WorkspaceApiError.code`, and the server's own
* sentence is the message, as on the legacy rail.
*/
function projectFailure(failure) {
	const httpStatus = "httpStatus" in failure ? failure.httpStatus : void 0;
	if (httpStatus === 404) return UNAVAILABLE;
	if (failure.code === "OPERATION_ALREADY_PENDING") return {
		status: "error",
		error: new WorkspaceApiError(t("billingOperation.operationAlreadyPendingDetail"), void 0, failure.code)
	};
	const serverCode = "serverCode" in failure ? failure.serverCode : void 0;
	const serverMessage = "serverMessage" in failure ? failure.serverMessage : void 0;
	return {
		status: "error",
		error: new WorkspaceApiError(serverMessage ?? t("billingOperation.subscriptionFailedDetail"), httpStatus, serverCode ?? failure.code)
	};
}
function unsuccessfulSettleDetail({ operation, phase }) {
	if (operation?.phase === "failed") return declineDetail(operation.declineReason);
	if (phase === "timed_out") return t(operation?.kind === "cancel" ? "billingOperation.cancelTimeout" : "billingOperation.subscriptionTimeout");
	return t("billingOperation.subscriptionFailedDetail");
}
function projectUnsuccessfulSettle(outcome) {
	const { operation, phase } = outcome;
	return {
		status: "error",
		error: new SettledOperationError(unsuccessfulSettleDetail(outcome), phase, operation?.id, operation && failureCategoryFor(operation))
	};
}
/**
* A command that settled anywhere but `succeeded` failed for the customer,
* exactly as a poller operation that ends in any other status does. A success
* with no operation is the server saying the state already held.
*/
function projectSubscriptionResult(result) {
	if (result.status === "error") return projectFailure(result);
	const { phase, operation } = result.value;
	if (phase !== "succeeded") return projectUnsuccessfulSettle(result.value);
	return operation === void 0 ? ALREADY_HELD : OBSERVED;
}
/**
* A settled subscribe as the body `handleSubscribeResponse` already handles.
* The SDK waits for the operation, so by the time this projects there is
* nothing left to poll: the status is always the settled `subscribed`, never
* the response's `needs_payment_method` or `pending_payment`, both of which
* the lifecycle drove to a conclusion first. `issuedStatus` is what the
* server answered before that, so `requiredPayment` keeps the line the legacy
* poller drew: it watched — and so counted and announced — exactly the
* subscribes the server could not activate on the spot. An adopted operation
* carries no issued status and is one the server was still settling, which is
* the same side of that line.
*
* An outcome carries no operation only when the server answered that the
* requested state already held, which subscribe never reaches: the route
* documents no already-held code.
*/
function projectSubscribeResult(result) {
	if (result.status === "error") return projectFailure(result);
	const { phase, operation, issuedStatus } = result.value;
	if (phase !== "succeeded" || operation === void 0) return projectUnsuccessfulSettle(result.value);
	return {
		status: "ok",
		value: {
			billing_op_id: operation.id,
			status: "subscribed",
			requiredPayment: issuedStatus !== "subscribed",
			operationObserved: true
		}
	};
}
function projectPreviewSubscribeResult(result) {
	return result.status === "error" ? projectFailure(result) : {
		status: "ok",
		value: result.value
	};
}
function projectPaymentPortalResult(result) {
	if (result.status === "error") return projectFailure(result);
	return {
		status: "ok",
		value: result.value.url
	};
}
var CANCEL_REFUSAL_COPY = {
	NOT_CANCELABLE: "billingOperation.cancelPaymentNotCancelable",
	PAYMENT_IN_FLIGHT: "billingOperation.cancelPaymentInFlight"
};
/**
* A cancel the server took is done: the lifecycle it woke re-reads the
* operation and settles it. Anything else reads as our own copy; the
* server's text stays diagnostic.
*/
function projectCancelOperationResult(result) {
	if (result.status !== "not_canceled" && result.status !== "error") return {
		status: "ok",
		value: void 0
	};
	return {
		status: "error",
		error: new WorkspaceApiError(t(result.status === "not_canceled" ? CANCEL_REFUSAL_COPY[result.code] : "billingOperation.cancelPaymentFailed"), "httpStatus" in result ? result.httpStatus : void 0, result.code)
	};
}
// src/platform/billing/sdk/webSessionBillingSession.ts
var SESSION_CODE = {
	NO_SESSION: "NOT_AUTHENTICATED",
	SESSION_EXPIRED: "NOT_AUTHENTICATED",
	SESSION_REVOKED: "NOT_AUTHENTICATED",
	WORKSPACE_ACCESS_DENIED: "ACCESS_DENIED",
	CSRF_STALE: "TOKEN_EXCHANGE_FAILED",
	SESSION_REQUEST_REFUSED: "TOKEN_EXCHANGE_FAILED",
	SSO_REQUIRED: "SSO_REQUIRED",
	SESSION_UNAVAILABLE: "TOKEN_EXCHANGE_FAILED"
};
var SIGNED_OUT = {
	phase: "signed-out",
	user: null,
	session: void 0
};
function sessionResult(result) {
	if (result.status === "ok") return {
		status: "ok",
		session: result.credential
	};
	if (result.code === "IDENTITY_CHANGED") return void 0;
	return {
		status: "error",
		code: SESSION_CODE[result.code],
		...result.httpStatus === void 0 ? {} : { httpStatus: result.httpStatus }
	};
}
/**
* The billing SDK's session on a tab signed in on the web session: tokens
* come from the session mint, and the scope from the session user and the
* selected workspace, which are known before anything is minted.
*/
function createWebSessionBillingSession(requests) {
	const webSession = useCloudWebSessionStore();
	const workspaceAuth = useWorkspaceSession();
	function getScope() {
		const user = webSession.signedInUser;
		const workspace = workspaceAuth.currentWorkspace;
		if (!user || !workspace) return void 0;
		return {
			userId: user.id,
			workspaceId: workspace.id,
			role: workspace.role
		};
	}
	function getSnapshot() {
		const scope = getScope();
		if (!scope) return SIGNED_OUT;
		return {
			phase: "minting",
			user: {
				uid: scope.userId,
				getIdToken: () => Promise.reject(/* @__PURE__ */ new Error("A web session has no Firebase ID token"))
			},
			session: void 0
		};
	}
	const mintWith = (mint) => async (_user, options) => {
		const scope = await requests.scope();
		if (!scope) return void 0;
		return sessionResult(await mint({
			...scope,
			workspaceId: options?.workspaceId
		}));
	};
	return {
		getScope,
		getSnapshot,
		subscribe: (listener) => watch(getScope, () => listener(getSnapshot()), { flush: "sync" }),
		ensureFresh: mintWith(requests.workspaceToken),
		remint: mintWith(requests.remintWorkspaceToken)
	};
}
// src/platform/billing/sdk/billingSdkStore.ts
var PROGRESS_SUMMARY = {
	topup: {
		processing: "billingOperation.topupProcessing",
		action: "billingOperation.topupActionRequired"
	},
	subscription: {
		processing: "billingOperation.subscriptionProcessing",
		action: "billingOperation.subscriptionActionRequired"
	}
};
var FRICTION_EVENT_NAMES = new Set(Object.values(BILLING_CHECKOUT_FRICTION_TELEMETRY_EVENT));
function isFrictionEvent(event) {
	return FRICTION_EVENT_NAMES.has(event.name);
}
var useBillingSdkStore = defineStore("billingSdk", () => {
	const workspaceAuthStore = useWorkspaceSession();
	const workspaceStore = useWorkspaceIdentity();
	const toast = useToast();
	const { flags } = useFeatureFlags();
	const billingCapabilities = useBillingCapabilities();
	const operations = shallowRef([]);
	const dismissed = shallowRef(/* @__PURE__ */ new Set());
	const resumedOperations = /* @__PURE__ */ new Set();
	const callerStarted = /* @__PURE__ */ new Set();
	const offeredActions = /* @__PURE__ */ new Map();
	const progressToasts = /* @__PURE__ */ new Map();
	const closedProgressToasts = /* @__PURE__ */ new Set();
	function sessionPorts() {
		const requests = webSessionRequests();
		if (requests) {
			const session = createWebSessionBillingSession(requests);
			return {
				session,
				scopeSource: session,
				workspaceId: requests.workspaceId
			};
		}
		return {
			session: workspaceAuthStore.getUnifiedSessionClient(),
			workspaceId: () => workspaceAuthStore.getUnifiedMintWorkspaceId()
		};
	}
	const sdk = createBillingSdk({
		...sessionPorts(),
		resolveUrl: ingestApiUrl,
		fetchImpl: fetchWithRetry,
		pointerStorage: safeSessionStorage,
		hostedDestination: () => flags.hostedBillingDestination,
		onTelemetry: reportTelemetry
	});
	sdk.lifecycle.subscribe((state) => {
		operations.value = sdk.lifecycle.getSnapshot();
		if (state.kind === "topup") onTopupChanged(state);
		else onSubscriptionChanged(state);
	});
	const wake = () => {
		if (document.visibilityState === "visible") sdk.lifecycle.wake();
	};
	useEventListener(document, "visibilitychange", wake);
	useEventListener(window, "focus", wake);
	const topupViews = computed(() => operations.value.filter((state) => !dismissed.value.has(state.id)).flatMap((state) => projectTopupOperation(state) ?? []));
	const isAddingCredits = computed(() => topupViews.value.some((view) => view.status === "pending" && view.authenticationState !== "failed_retryable"));
	const topupActionOperation = computed(() => topupViews.value.find(needsCustomerAttention));
	const hostedActionUrl = (state) => state.phase === "pending" ? validateActionUrl(state.actionUrl) : void 0;
	const subscriptionActionUrl = computed(() => operations.value.flatMap((state) => state.kind === "subscription" ? hostedActionUrl(state) ?? [] : [])[0] ?? null);
	const operationRecords = computed(() => operations.value.flatMap((state) => projectOperationRecord(state) ?? []));
	const hasPendingOperations = computed(() => operationRecords.value.some((record) => record.status === "pending"));
	const isSettingUp = computed(() => operationRecords.value.some((record) => record.kind === "subscription" && record.status === "pending" && record.authenticationState !== "requires_action" && record.authenticationState !== "failed_retryable" && !isParkedCheckout(record) && record.workspaceId === workspaceStore.activeWorkspaceId));
	const subscriptionActionOperation = computed(() => operationRecords.value.find((record) => record.kind === "subscription" && record.workspaceId === workspaceStore.activeWorkspaceId && needsCustomerAttention(record)));
	function getOperation(opId) {
		return operationRecords.value.find((record) => record.opId === opId);
	}
	function reportTelemetry(event) {
		if (isFrictionEvent(event)) {
			useTelemetry()?.trackBillingEvent(toBillingTelemetryEvent(event));
			return;
		}
		if (event.operation_type === "topup" && !event.resumed) return;
		const started = event.name === BILLING_OPERATION_TELEMETRY_EVENT.started;
		if (started && event.resumed) resumedOperations.add(event.billing_op_id);
		if (started && !event.resumed && callerStarted.has(event.operation_type)) return;
		useTelemetry()?.trackBillingEvent(toBillingTelemetryEvent(event, getCheckoutJourneyPaymentIntentSource(event.billing_op_id)));
	}
	async function withCallerStart(kind, run) {
		callerStarted.add(kind);
		try {
			return await run();
		} finally {
			callerStarted.delete(kind);
		}
	}
	function onTopupChanged(state) {
		if (state.phase === "pending") {
			syncProgressToast(state, "topup");
			return;
		}
		clearProgressToast(state.id);
		closedProgressToasts.delete(state.id);
		dismissed.value = new Set([...dismissed.value].filter((id) => id !== state.id));
		if (state.phase === "timed_out") toast.error(t("billingOperation.topupTimeout"));
		if (resumedOperations.delete(state.id)) settleResumed(state);
	}
	function syncProgressToast(state, kind) {
		const progress = progressToastKind({
			actionUrl: state.actionUrl,
			phase: state.serverPhase
		});
		const current = progressToasts.get(state.id);
		if (current?.kind === progress) return;
		if (current && toast.takeClosedByUser(current.id)) closedProgressToasts.add(state.id);
		clearProgressToast(state.id);
		if (progress === void 0 || progress === "processing" && closedProgressToasts.has(state.id)) return;
		const title = t(PROGRESS_SUMMARY[kind][progress]);
		const id = progress === "action" ? toast.warning(title) : toast.loading(title);
		progressToasts.set(state.id, {
			kind: progress,
			id
		});
	}
	function clearProgressToast(operationId) {
		const current = progressToasts.get(operationId);
		if (!current) return;
		toast.dismiss(current.id);
		progressToasts.delete(operationId);
	}
	function onSubscriptionChanged(state) {
		if (state.phase !== "pending") {
			clearProgressToast(state.id);
			closedProgressToasts.delete(state.id);
			offeredActions.delete(state.id);
			if (resumedOperations.delete(state.id)) settleResumedSubscription(state);
			return;
		}
		if (state.kind === "subscription") syncProgressToast(state, "subscription");
		if (resumedOperations.has(state.id)) return;
		openHostedAction(state);
	}
	function openHostedStep(operationId, actionUrl) {
		if (!openBillingUrl(actionUrl)) return false;
		sdk.lifecycle.reportHostedStepOpened(operationId, "new_tab");
		return true;
	}
	function isHostedStepOwed(operationId, actionUrl) {
		const current = sdk.lifecycle.get(operationId);
		return current !== void 0 && hostedActionUrl(current) === actionUrl;
	}
	function openHostedAction(state) {
		const actionUrl = hostedActionUrl(state);
		if (actionUrl === void 0) return;
		const offered = offeredActions.get(state.id) ?? /* @__PURE__ */ new Set();
		if (offered.has(actionUrl)) return;
		offeredActions.set(state.id, offered.add(actionUrl));
		if (openHostedStep(state.id, actionUrl)) return;
		toast.warning(t("g.warning"), {
			description: t("subscription.preview.paymentPopupBlocked"),
			action: {
				label: t("subscription.planLoadErrorRetry"),
				onClick: () => {
					if (isHostedStepOwed(state.id, actionUrl)) openHostedStep(state.id, actionUrl);
				}
			}
		});
	}
	async function settleResumed(state) {
		if (state.phase === "succeeded") {
			await Promise.allSettled([refreshBilling("account"), billingCapabilities.refresh()]);
			useDialogStore().closeDialog({ key: "top-up-credits" });
			useSettingsDialog().show("credits");
			toast.success(t("billingOperation.topupSuccess"), { duration: 5e3 });
			return;
		}
		if (state.phase === "failed") toast.error(t("billingOperation.topupFailed"), {
			description: declineDetail(state.declineReason),
			duration: 7e3
		});
	}
	async function settleResumedSubscription(state) {
		if (state.phase === "succeeded") {
			await refreshAfterSubscriptionChange();
			toast.success(t("billingOperation.subscriptionSuccess"), { duration: 5e3 });
			return;
		}
		if (state.phase === "timed_out") {
			toast.error(t("billingOperation.subscriptionTimeout"));
			return;
		}
		if (state.phase === "failed") toast.error(t("billingOperation.subscriptionFailed"), {
			description: declineDetail(state.declineReason),
			duration: 7e3
		});
	}
	async function createTopup(amountCents) {
		const result = await sdk.topup.createTopupCheckout({ amountCents });
		if (result.status === "ok") billingCapabilities.refresh();
		return projectTopupResult(result, amountCents);
	}
	async function quoteTopup(amountCents, signal) {
		const quoted = await sdk.topup.quoteTopup({
			amountCents,
			signal
		});
		if (quoted.status !== "ok") return null;
		const { credits, paymentMethodConfigurationId, balanceAfter } = quoted.value;
		const paymentConfigured = paymentMethodConfigurationId !== void 0;
		return balanceAfter === void 0 ? {
			credits,
			paymentConfigured
		} : {
			credits,
			paymentConfigured,
			balanceAfter
		};
	}
	async function openTopupPurchase(amountCents, signal, autoTopUp) {
		const opened = await sdk.topup.createTopupPurchase({
			amountCents,
			signal,
			...autoTopUp === void 0 ? {} : { autoTopUp }
		});
		return opened.status === "ok" ? opened.value.purchaseId : void 0;
	}
	async function createHostedTopupCheckout(amountCents, returnUrl, signal, autoTopUp) {
		return projectHostedTopupCheckoutResult(await sdk.topup.createHostedTopupCheckout({
			amountCents,
			returnUrl,
			...signal === void 0 ? {} : { signal },
			...autoTopUp === void 0 ? {} : { autoTopUp }
		}));
	}
	const subscriptionRouteAvailable = shallowRef(true);
	async function onSubscriptionRoute(run) {
		if (!subscriptionRouteAvailable.value) return { status: "unavailable" };
		const outcome = await run();
		if (outcome.status === "unavailable") subscriptionRouteAvailable.value = false;
		return outcome;
	}
	async function runSubscriptionCommand(command, refresh) {
		const outcome = await onSubscriptionRoute(command);
		if (outcome.status === "ok") await refresh();
		return outcome;
	}
	async function refreshAfterCancel() {
		await Promise.allSettled([refreshBilling("account"), billingCapabilities.refresh()]);
	}
	async function refreshAfterSubscriptionChange() {
		await Promise.allSettled([refreshBilling("subscription"), billingCapabilities.refresh()]);
	}
	function cancelSubscription() {
		return withCallerStart("cancel", () => runSubscriptionCommand(async () => projectSubscriptionResult(await sdk.commands.cancelSubscription()), refreshAfterCancel));
	}
	function resubscribe() {
		return runSubscriptionCommand(async () => projectSubscriptionResult(await sdk.commands.resubscribe()), refreshAfterSubscriptionChange);
	}
	function subscribe(input, { callerStarted: announced = false } = {}) {
		const run = () => runSubscriptionCommand(async () => projectSubscribeResult(await sdk.commands.subscribe(input)), refreshAfterSubscriptionChange);
		return announced ? withCallerStart("subscription", run) : run();
	}
	async function previewSubscribe(input) {
		return onSubscriptionRoute(async () => projectPreviewSubscribeResult(await sdk.commands.previewSubscribe(input)));
	}
	async function openPaymentPortal(returnUrl) {
		const outcome = await onSubscriptionRoute(async () => projectPaymentPortalResult(await sdk.commands.openPaymentPortal({ returnUrl })));
		if (outcome.status === "ok") sdk.paymentMethods.invalidate();
		return outcome;
	}
	async function cancelOperation(opId) {
		return projectCancelOperationResult(await sdk.commands.cancelOperation(opId));
	}
	/** Adopts the operation the server reports pending; true once one is adopted. */
	async function recover() {
		const adopted = await sdk.lifecycle.recover();
		return adopted.status === "ok" && adopted.value !== void 0;
	}
	/**
	* Adopt the operation the server reports pending and resolve once it settles,
	* for the caller that has something to decide on the outcome.
	* `lifecycle.recover()` resolves at adoption, not at settlement, and it
	* adopts whatever the server names — so an id other than the one asked for
	* means the pointer this caller held is stale.
	*/
	async function recoverPendingOperation(opId) {
		const adopted = await sdk.lifecycle.recover();
		if (adopted.status === "error" || adopted.value?.id !== opId) return;
		const record = computed(() => getOperation(opId));
		return until(record).toMatch((view) => view === void 0 || view.status !== "pending");
	}
	async function readStatus(options) {
		const result = await sdk.status.read(options);
		if (result.status === "error") return result;
		const status = projectBillingStatus(result.value.status);
		return status === void 0 ? {
			status: "error",
			code: "MALFORMED_RESPONSE"
		} : {
			status: "ok",
			value: status
		};
	}
	async function readBalance(options) {
		const result = await sdk.credits.read(options);
		return result.status === "ok" ? {
			status: "ok",
			value: projectBillingBalance(result.value.balance)
		} : result;
	}
	async function readPlans() {
		const result = await sdk.plans.read();
		if (result.status === "error") return result;
		const plans = projectBillingPlans(result.value.data);
		return plans === void 0 ? {
			status: "error",
			code: "MALFORMED_RESPONSE"
		} : {
			status: "ok",
			value: plans
		};
	}
	async function readCapabilities(options) {
		const result = await sdk.capabilities.read(options);
		return result.status === "ok" ? {
			status: "ok",
			value: projectBillingCapabilities(result.value)
		} : result;
	}
	async function readPaymentMethods() {
		const result = await sdk.paymentMethods.read();
		return result.status === "ok" ? {
			status: "ok",
			value: [...result.value.methods]
		} : result;
	}
	function savedPaymentMethodsSnapshot() {
		const snapshot = sdk.paymentMethods.getSnapshot();
		return snapshot && [...snapshot.methods];
	}
	async function readEvents(options) {
		const result = await sdk.events.read(options);
		if (result.status === "error") return result;
		const { events, page, limit, total, totalPages } = result.value;
		return {
			status: "ok",
			value: {
				events: [...events],
				page,
				limit,
				total,
				totalPages
			}
		};
	}
	function dismissOperation(operationId) {
		dismissed.value = /* @__PURE__ */ new Set([...dismissed.value, operationId]);
	}
	return {
		isAddingCredits,
		topupActionOperation,
		subscriptionActionUrl,
		hasPendingOperations,
		isSettingUp,
		subscriptionActionOperation,
		subscriptionRouteAvailable,
		getOperation,
		recoverPendingOperation,
		createTopup,
		createHostedTopupCheckout,
		openTopupPurchase,
		quoteTopup,
		subscribe,
		previewSubscribe,
		cancelSubscription,
		resubscribe,
		openPaymentPortal,
		cancelOperation,
		recover,
		readStatus,
		readBalance,
		readPlans,
		readCapabilities,
		readPaymentMethods,
		savedPaymentMethodsSnapshot,
		readEvents,
		dismissOperation
	};
});
provideBillingSdkStore(useBillingSdkStore);
// src/platform/billing/stores/billingOperationStore.ts
var INITIAL_INTERVAL_MS = 1e3;
var MAX_INTERVAL_MS = 8e3;
var ACTION_REQUIRED_INTERVAL_MS = 3e4;
var ACTION_DISCOVERY_WINDOW_MS = 6e4;
var BACKOFF_MULTIPLIER = 1.5;
var TIMEOUT_MS = 12e4;
var SUBSCRIPTION_ACTION_DISCOVERY_TIMEOUT_MS = 3e5;
var AUTHENTICATION_TIMEOUT_MS = 828e5;
var CHECKOUT_SUPERSEDED_REASON = "checkout_superseded";
var FAILURE_DETAIL_KEYS = new Map([
	["billingOperation.insufficientFundsDetail", ["insufficient_funds"]],
	["billingOperation.expiredCardDetail", ["expired_card"]],
	["billingOperation.incorrectCvcDetail", ["incorrect_cvc", "invalid_cvc"]],
	["billingOperation.incorrectNumberDetail", ["incorrect_number", "invalid_number"]],
	["billingOperation.noPaymentMethodDetail", ["reset_now_no_payment_method"]],
	["billingOperation.topupMethodIncompatibleDetail", ["topup_currency_incompatible"]],
	["billingOperation.authenticationFailedDetail", [
		"authentication_failed",
		"authentication_required",
		"payment_intent_authentication_failure",
		"payment_not_completed",
		"payment_method_customer_decline",
		"payment_intent_payment_attempt_expired"
	]],
	["billingOperation.processingErrorDetail", [
		"processing_error",
		"issuer_not_available",
		"try_again_later"
	]],
	["billingOperation.paymentDeclinedDetail", [
		"card_declined",
		"generic_decline",
		"fraudulent",
		"lost_card",
		"stolen_card",
		"pickup_card",
		"invalid_account",
		"card_velocity_exceeded",
		"approve_with_id",
		"call_issuer",
		"do_not_honor",
		"do_not_try_again",
		"not_permitted",
		"restricted_card",
		"security_violation",
		"service_not_allowed",
		"transaction_not_allowed",
		"initial_subscription_rejected",
		"subscribe_invoice_payment_failed",
		"topup_payment_declined",
		"topup_invoice_payment_failed",
		"upgrade_payment_declined",
		"upgrade_invoice_payment_failed",
		"team_credit_raise_payment_declined",
		"reset_now_payment_declined",
		"reset_now_invoice_payment_failed"
	]]
].flatMap(([key, codes]) => codes.map((code) => [code, key])));
function trackLegacyBillingEvent(event) {
	useTelemetry()?.trackBillingEvent({
		...event,
		billing_client: "legacy"
	});
}
function isPaymentOperation(type) {
	return type === "subscription" || type === "topup";
}
var useBillingOperationStore = defineStore("billingOperation", () => {
	const workspaceStore = useWorkspaceIdentity();
	const toast = useToast();
	const operations = ref(/* @__PURE__ */ new Map());
	const timeouts = /* @__PURE__ */ new Map();
	const intervals = /* @__PURE__ */ new Map();
	const waitingWithoutActionSince = /* @__PURE__ */ new Map();
	const progressToasts = /* @__PURE__ */ new Map();
	const progressToastsAwaitingFirstRead = /* @__PURE__ */ new Set();
	const dismissedProgressToasts = /* @__PURE__ */ new Set();
	const terminalResolvers = /* @__PURE__ */ new Map();
	const terminalPromises = /* @__PURE__ */ new Map();
	const inFlightPolls = /* @__PURE__ */ new Map();
	const generations = /* @__PURE__ */ new Map();
	useEventListener(document, "visibilitychange", () => {
		if (document.visibilityState === "visible") pollPendingOperations();
	});
	const hasPendingOperations = computed(() => [...operations.value.values()].some((op) => op.status === "pending"));
	const isSettingUp = computed(() => [...operations.value.values()].some((op) => op.status === "pending" && op.authenticationState !== "requires_action" && op.authenticationState !== "failed_retryable" && !isParkedCheckout(op) && op.type === "subscription" && op.workspaceId === workspaceStore.activeWorkspaceId));
	const isAddingCredits = computed(() => [...operations.value.values()].some((op) => op.status === "pending" && op.authenticationState !== "failed_retryable" && !op.dismissed && op.type === "topup" && op.workspaceId === workspaceStore.activeWorkspaceId));
	const subscriptionActionOperation = computed(() => [...operations.value.values()].find((op) => op.type === "subscription" && op.workspaceId === workspaceStore.activeWorkspaceId && needsCustomerAttention(op)));
	const topupActionOperation = computed(() => [...operations.value.values()].find((op) => op.type === "topup" && op.workspaceId === workspaceStore.activeWorkspaceId && !op.dismissed && needsCustomerAttention(op)));
	function getOperation(opId) {
		return operations.value.get(opId);
	}
	function syncProgressToast(opId, type, kind) {
		const previous = progressToasts.get(opId);
		if (previous?.kind === kind) return;
		if (previous) {
			progressToasts.delete(opId);
			if (toast.takeClosedByUser(previous.id)) dismissedProgressToasts.add(opId);
			else toast.dismiss(previous.id);
		}
		if (kind === void 0 || kind === "processing" && dismissedProgressToasts.has(opId)) return;
		const messageKey = type === "subscription" ? kind === "action" ? "billingOperation.subscriptionActionRequired" : "billingOperation.subscriptionProcessing" : kind === "action" ? "billingOperation.topupActionRequired" : "billingOperation.topupProcessing";
		const id = kind === "action" ? toast.warning(t(messageKey)) : toast.loading(t(messageKey));
		progressToasts.set(opId, {
			kind,
			id
		});
	}
	function announceStart(operation, metadata) {
		if (!isPaymentOperation(operation.type)) return;
		if (metadata?.resumed && operation.actionUrl === null) {
			progressToastsAwaitingFirstRead.add(operation.opId);
			return;
		}
		syncProgressToast(operation.opId, operation.type, progressToastKind(operation));
	}
	function syncProgressToastAfterRead(before, after) {
		if (isPaymentOperation(after.type) && progressToastsAwaitingFirstRead.delete(after.opId)) {
			syncProgressToast(after.opId, after.type, progressToastKind(after));
			return;
		}
		syncProgressToastOnChange(before, after);
	}
	function syncProgressToastOnChange(before, after) {
		if (!isPaymentOperation(after.type)) return;
		const kind = progressToastKind(after);
		if (kind !== progressToastKind(before)) syncProgressToast(after.opId, after.type, kind);
	}
	function isAwaitingPaymentMethod(operation) {
		return operation.phase === null || operation.phase === "awaiting_payment_method";
	}
	function showsOnlyPaymentMethodUrl(operation) {
		return operation.actionUrl === null || operation.actionUrl === operation.paymentMethodUrl;
	}
	function adoptPaymentMethodUrl(operation, paymentMethodUrl) {
		if (!paymentMethodUrl || operation.status !== "pending" || !isAwaitingPaymentMethod(operation) || !showsOnlyPaymentMethodUrl(operation)) return;
		const updated = {
			...operation,
			actionUrl: paymentMethodUrl,
			paymentMethodUrl,
			authenticationRequiredSeen: true
		};
		operations.value = new Map(operations.value).set(operation.opId, updated);
		syncProgressToastAfterRead(operation, updated);
	}
	function createPendingOperation(opId, type, metadata, initialActionUrl) {
		const paymentMethodUrl = validateActionUrl(metadata?.paymentMethodUrl);
		const actionUrl = validateActionUrl(initialActionUrl) ?? paymentMethodUrl;
		const now = Date.now();
		return {
			opId,
			type,
			status: "pending",
			errorMessage: null,
			startedAt: now,
			operationStartedAt: metadata?.attemptStartedAt ?? now,
			businessAttemptStartedAt: metadata?.attemptStartedAt,
			actionUrl,
			paymentMethodUrl,
			authenticationState: null,
			isAuthenticating: false,
			canRetryAuthentication: false,
			authenticationRequiredSeen: actionUrl !== null,
			blockedOnCustomerSeen: false,
			workspaceId: metadata?.workspaceId ?? workspaceStore.activeWorkspaceId,
			tier: metadata?.tier,
			cycle: metadata?.cycle,
			checkoutType: metadata?.checkoutType,
			paymentIntentSource: metadata?.paymentIntentSource ?? getCheckoutJourneyPaymentIntentSource(opId),
			phase: null,
			downgradeToPersonal: metadata?.downgradeToPersonal,
			dismissed: false
		};
	}
	function startOperation(opId, type, metadata, initialActionUrl) {
		const existing = operations.value.get(opId);
		if (existing && existing.status !== "timeout") {
			adoptPaymentMethodUrl(existing, validateActionUrl(metadata?.paymentMethodUrl));
			return terminalPromises.get(opId) ?? Promise.resolve(existing);
		}
		if (existing) clearOperation(opId);
		const operation = createPendingOperation(opId, type, metadata, initialActionUrl);
		generations.set(opId, Symbol(opId));
		operations.value = new Map(operations.value).set(opId, operation);
		intervals.set(opId, INITIAL_INTERVAL_MS);
		if (metadata?.attemptStartedAt === void 0) trackLegacyBillingEvent({
			operation: "operation",
			stage: "started",
			outcome: "pending",
			operation_type: type
		});
		announceStart(operation, metadata);
		const terminal = new Promise((resolve) => {
			terminalResolvers.set(opId, resolve);
		});
		terminalPromises.set(opId, terminal);
		poll(opId);
		return terminal;
	}
	async function poll(opId) {
		const inFlight = inFlightPolls.get(opId);
		if (inFlight) {
			await inFlight;
			return;
		}
		const request = pollOnce(opId).finally(() => {
			inFlightPolls.delete(opId);
		});
		inFlightPolls.set(opId, request);
		await request;
	}
	function isStalePoll(opId, generation) {
		return generations.get(opId) !== generation || operations.value.get(opId)?.status !== "pending";
	}
	async function pollOnce(opId) {
		const operation = operations.value.get(opId);
		if (!operation || operation.status !== "pending") return;
		pausePolling(opId);
		if (operation.isAuthenticating) return;
		if (stopIfTimedOut(opId, operation)) return;
		if (operation.workspaceId !== workspaceStore.activeWorkspaceId) {
			scheduleNextPoll(opId);
			return;
		}
		const generation = generations.get(opId);
		try {
			const response = await billingApi.getBillingOpStatus(opId);
			if (isStalePoll(opId, generation)) return;
			if (operation.workspaceId !== workspaceStore.activeWorkspaceId) {
				if (stopIfTimedOut(opId, operation)) return;
				scheduleNextPoll(opId);
				return;
			}
			if (response.status === "succeeded") {
				await handleSuccess(opId);
				return;
			}
			if (response.status === "failed") {
				handleFailure(opId, response.error_message ?? null, {
					action: response.recovery_action,
					retryable: response.retryable
				});
				return;
			}
			if (response.status === "reconciliation_needed") {
				handleReconciliationNeeded(opId);
				return;
			}
			updateOperationPhase(opId, response.phase ?? null);
			if (stopIfTimedOut(opId, operations.value.get(opId) ?? operation)) return;
			updateOperationActionUrl(opId, validateActionUrl(response.action_url), response.authentication_deadline);
			scheduleNextPoll(opId);
		} catch {
			const currentOperation = operations.value.get(opId);
			if (!currentOperation || isStalePoll(opId, generation)) return;
			if (stopIfTimedOut(opId, currentOperation)) return;
			scheduleNextPoll(opId);
		}
	}
	function pollPendingOperations() {
		for (const operation of operations.value.values()) if (operation.workspaceId === workspaceStore.activeWorkspaceId && operation.status === "pending" && !operation.isAuthenticating) {
			pausePolling(operation.opId);
			poll(operation.opId);
		}
	}
	function isWaitingOnCustomer(operation) {
		return isBlockedOnCustomerPhase(operation.phase) || operation.authenticationState === "requires_action" || operation.actionUrl !== null || operation.authenticationState === "failed_retryable" && operation.authenticationRequiredSeen;
	}
	function isParkedAwaitingCustomer(operation, waitedWithoutActionMs) {
		if (!isWaitingOnCustomer(operation)) return false;
		return customerCanAct(operation) || waitedWithoutActionMs >= ACTION_DISCOVERY_WINDOW_MS;
	}
	function trackWaitWithoutAction(operation) {
		if (!isWaitingOnCustomer(operation) || customerCanAct(operation)) {
			waitingWithoutActionSince.delete(operation.opId);
			return 0;
		}
		const now = Date.now();
		const since = waitingWithoutActionSince.get(operation.opId) ?? now;
		waitingWithoutActionSince.set(operation.opId, since);
		return now - since;
	}
	function customerCanAct(operation) {
		return customerCanActHere(legacyOperationActionHold(operation, false));
	}
	function scheduleNextPoll(opId) {
		const operation = operations.value.get(opId);
		if (!operation || operation.status !== "pending") return;
		pausePolling(opId);
		const nextInterval = isParkedAwaitingCustomer(operation, trackWaitWithoutAction(operation)) ? ACTION_REQUIRED_INTERVAL_MS : Math.min((intervals.get(opId) ?? INITIAL_INTERVAL_MS) * BACKOFF_MULTIPLIER, MAX_INTERVAL_MS);
		intervals.set(opId, nextInterval);
		const timeoutId = setTimeout(() => void poll(opId), nextInterval);
		timeouts.set(opId, timeoutId);
	}
	function validateActionUrl(value) {
		if (!value) return null;
		try {
			return new URL(value).protocol === "https:" ? value : null;
		} catch {
			return null;
		}
	}
	function hasTimedOut(operation) {
		const elapsed = Date.now() - operation.startedAt;
		if (isPaymentOperation(operation.type) && (operation.authenticationRequiredSeen || operation.blockedOnCustomerSeen)) return elapsed > AUTHENTICATION_TIMEOUT_MS;
		return operation.type === "subscription" ? elapsed > SUBSCRIPTION_ACTION_DISCOVERY_TIMEOUT_MS : elapsed > TIMEOUT_MS;
	}
	function updateOperation(opId, patch) {
		const operation = operations.value.get(opId);
		if (!operation) return;
		const settled = patch.status !== void 0 && patch.status !== "pending";
		operations.value = new Map(operations.value).set(opId, {
			...operation,
			...patch,
			...settled && { paymentMethodUrl: null }
		});
	}
	function pausePolling(opId) {
		const timeoutId = timeouts.get(opId);
		if (timeoutId) clearTimeout(timeoutId);
		timeouts.delete(opId);
	}
	function stopIfTimedOut(opId, operation) {
		if (!hasTimedOut(operation)) return false;
		handleTimeout(opId);
		return true;
	}
	function updateOperationPhase(opId, phase) {
		const operation = operations.value.get(opId);
		if (!operation || operation.status !== "pending" || operation.phase === phase) return;
		const updated = {
			...operation,
			phase,
			blockedOnCustomerSeen: operation.blockedOnCustomerSeen || isBlockedOnCustomerPhase(phase)
		};
		operations.value = new Map(operations.value).set(opId, updated);
		syncProgressToastOnChange(operation, updated);
	}
	function keptPaymentMethodUrl(operation, polledActionUrl) {
		return polledActionUrl === null && operation.phase === "awaiting_payment_method" ? operation.paymentMethodUrl : null;
	}
	function updateOperationActionUrl(opId, actionUrl, authenticationDeadline) {
		const operation = operations.value.get(opId);
		if (!operation || operation.status !== "pending") return;
		const paymentMethodUrl = keptPaymentMethodUrl(operation, actionUrl);
		const shownUrl = actionUrl ?? paymentMethodUrl;
		const updated = {
			...operation,
			actionUrl: shownUrl,
			paymentMethodUrl,
			authenticationDeadline,
			authenticationRequiredSeen: operation.authenticationRequiredSeen || shownUrl !== null
		};
		operations.value = new Map(operations.value).set(opId, updated);
		syncProgressToastAfterRead(operation, updated);
	}
	async function handleSuccess(opId) {
		const operation = operations.value.get(opId);
		if (!operation) return;
		updateOperationStatus(opId, "succeeded", null);
		if (getActiveCheckoutJourney()?.billing_op_id === opId) clearCheckoutJourney();
		try {
			cleanup(opId);
			try {
				trackSuccessTelemetry(opId, operation);
			} catch (error) {
				reportError(error, {
					surface: "billing",
					errorType: "failure_tracking_billing_operation_success_telemetry",
					context: { billing_op_id: opId }
				});
			}
			if (operation.type === "retention") return;
			const capabilities = useBillingCapabilities();
			if (operation.type === "subscription") await Promise.allSettled([refreshBilling("subscription"), capabilities.refresh()]);
			else await Promise.allSettled([refreshBilling("account"), capabilities.refresh()]);
			if (operation.type === "cancel") {
				if (operation.workspaceId) useWorkspaceBillingStateStore().updateSummary(operation.workspaceId, { isSubscribed: false });
				return;
			}
			if (operation.type === "topup") {
				useDialogStore().closeDialog({ key: "top-up-credits" });
				useSettingsDialog().show("credits");
			}
			const messageKey = operation.type === "subscription" ? "billingOperation.subscriptionSuccess" : "billingOperation.topupSuccess";
			toast.success(t(messageKey), { duration: 5e3 });
		} catch (error) {
			reportError(error, {
				surface: "billing",
				errorType: "failure_handling_billing_operation_success",
				context: { billing_op_id: opId }
			});
			throw error;
		} finally {
			resolveTerminal(opId);
		}
	}
	function trackSuccessTelemetry(opId, operation) {
		const telemetry = useTelemetry();
		const now = Date.now();
		const operationDurationMs = now - operation.operationStartedAt;
		trackLegacyBillingEvent({
			operation: "operation",
			stage: "succeeded",
			outcome: "success",
			billing_op_id: opId,
			operation_type: operation.type,
			tier: operation.tier,
			cycle: operation.cycle,
			checkout_type: operation.checkoutType,
			payment_intent_source: operation.paymentIntentSource,
			duration_ms: operationDurationMs
		});
		if (operation.type === "subscription" && operation.businessAttemptStartedAt !== void 0) {
			const durationMs = now - operation.businessAttemptStartedAt;
			trackLegacyBillingEvent({
				operation: "subscription_checkout",
				stage: "succeeded",
				outcome: "success",
				tier: operation.tier,
				cycle: operation.cycle,
				checkout_type: operation.checkoutType,
				payment_intent_source: operation.paymentIntentSource,
				billing_op_id: opId,
				duration_ms: durationMs
			});
			if (!operation.downgradeToPersonal) telemetry?.trackMonthlySubscriptionSucceeded({
				tier: operation.tier,
				cycle: operation.cycle,
				checkout_type: operation.checkoutType,
				payment_intent_source: operation.paymentIntentSource,
				billing_op_id: opId
			});
		} else if (operation.type === "topup" && operation.businessAttemptStartedAt !== void 0) trackLegacyBillingEvent({
			operation: "topup",
			stage: "succeeded",
			outcome: "success",
			billing_op_id: opId,
			payment_intent_source: operation.paymentIntentSource,
			duration_ms: now - operation.businessAttemptStartedAt
		});
		if (operation.downgradeToPersonal) trackLegacyBillingEvent({
			operation: "downgrade_to_personal",
			stage: "succeeded",
			outcome: "success",
			member_removal_count: operation.downgradeToPersonal.memberRemovalCount,
			member_removal_failures: operation.downgradeToPersonal.memberRemovalFailures,
			target_tier: operation.downgradeToPersonal.targetTier,
			duration_ms: now - operation.downgradeToPersonal.startedAt
		});
	}
	function handleFailure(opId, errorMessage, recovery) {
		const operation = operations.value.get(opId);
		if (!operation) return;
		const superseded = errorMessage === CHECKOUT_SUPERSEDED_REASON;
		const defaultMessage = failureMessage(operation.type);
		const chargesACard = isPaymentOperation(operation.type) && !operation.downgradeToPersonal;
		const detail = billingFailureDetail(operation.type, errorMessage, chargesACard ? recovery : void 0);
		updateOperationStatus(opId, "failed", detail ?? defaultMessage);
		cleanup(opId);
		const now = Date.now();
		const failureCategory = superseded ? "stale_operation" : categorizePollFailure(operation.type, errorMessage, Boolean(operation.downgradeToPersonal));
		trackLegacyBillingEvent({
			operation: "operation",
			stage: "failed",
			outcome: "failure",
			billing_op_id: opId,
			operation_type: operation.type,
			tier: operation.tier,
			cycle: operation.cycle,
			checkout_type: operation.checkoutType,
			payment_intent_source: operation.paymentIntentSource,
			failure_category: failureCategory,
			duration_ms: now - operation.operationStartedAt
		});
		if (operation.type === "subscription" && operation.businessAttemptStartedAt !== void 0) trackLegacyBillingEvent({
			operation: "subscription_checkout",
			stage: "failed",
			outcome: "failure",
			tier: operation.tier,
			cycle: operation.cycle,
			checkout_type: operation.checkoutType,
			payment_intent_source: operation.paymentIntentSource,
			billing_op_id: opId,
			failure_category: failureCategory,
			duration_ms: now - operation.businessAttemptStartedAt
		});
		else if (operation.type === "topup" && operation.businessAttemptStartedAt !== void 0) trackLegacyBillingEvent({
			operation: "topup",
			stage: "failed",
			outcome: "failure",
			billing_op_id: opId,
			payment_intent_source: operation.paymentIntentSource,
			failure_category: failureCategory,
			duration_ms: now - operation.businessAttemptStartedAt
		});
		if (operation.downgradeToPersonal) trackLegacyBillingEvent({
			operation: "downgrade_to_personal",
			stage: "failed",
			outcome: "failure",
			member_removal_count: operation.downgradeToPersonal.memberRemovalCount,
			member_removal_failures: operation.downgradeToPersonal.memberRemovalFailures,
			target_tier: operation.downgradeToPersonal.targetTier,
			failure_category: failureCategory,
			duration_ms: now - operation.downgradeToPersonal.startedAt
		});
		if (isPaymentOperation(operation.type) && !superseded) toast.error(defaultMessage, {
			description: detail ?? void 0,
			duration: 7e3
		});
		resolveTerminal(opId);
	}
	function handleReconciliationNeeded(opId) {
		const operation = operations.value.get(opId);
		if (!operation) return;
		updateOperation(opId, {
			status: "reconciliation_needed",
			authenticationState: "reconciliation_needed",
			canRetryAuthentication: false,
			isAuthenticating: false,
			errorMessage: null,
			actionUrl: null
		});
		cleanup(opId);
		const now = Date.now();
		trackLegacyBillingEvent({
			operation: "operation",
			stage: "failed",
			outcome: "failure",
			billing_op_id: opId,
			operation_type: operation.type,
			tier: operation.tier,
			cycle: operation.cycle,
			checkout_type: operation.checkoutType,
			payment_intent_source: operation.paymentIntentSource,
			failure_category: "reconciliation_needed",
			duration_ms: now - operation.operationStartedAt
		});
		if (operation.type === "subscription" && operation.businessAttemptStartedAt !== void 0) trackLegacyBillingEvent({
			operation: "subscription_checkout",
			stage: "failed",
			outcome: "failure",
			tier: operation.tier,
			cycle: operation.cycle,
			checkout_type: operation.checkoutType,
			payment_intent_source: operation.paymentIntentSource,
			billing_op_id: opId,
			failure_category: "reconciliation_needed",
			duration_ms: now - operation.businessAttemptStartedAt
		});
		else if (operation.type === "topup" && operation.businessAttemptStartedAt !== void 0) trackLegacyBillingEvent({
			operation: "topup",
			stage: "failed",
			outcome: "failure",
			billing_op_id: opId,
			payment_intent_source: operation.paymentIntentSource,
			failure_category: "reconciliation_needed",
			duration_ms: now - operation.businessAttemptStartedAt
		});
		if (operation.downgradeToPersonal) trackLegacyBillingEvent({
			operation: "downgrade_to_personal",
			stage: "failed",
			outcome: "failure",
			member_removal_count: operation.downgradeToPersonal.memberRemovalCount,
			member_removal_failures: operation.downgradeToPersonal.memberRemovalFailures,
			target_tier: operation.downgradeToPersonal.targetTier,
			failure_category: "reconciliation_needed",
			duration_ms: now - operation.downgradeToPersonal.startedAt
		});
		resolveTerminal(opId);
	}
	function handleTimeout(opId) {
		const operation = operations.value.get(opId);
		if (!operation) return;
		const message = timeoutMessage(operation.type);
		updateOperationStatus(opId, "timeout", message);
		cleanup(opId);
		const now = Date.now();
		trackLegacyBillingEvent({
			operation: "operation",
			stage: "timeout",
			outcome: "failure",
			billing_op_id: opId,
			operation_type: operation.type,
			tier: operation.tier,
			cycle: operation.cycle,
			checkout_type: operation.checkoutType,
			payment_intent_source: operation.paymentIntentSource,
			failure_category: "poll_timeout",
			duration_ms: now - operation.operationStartedAt
		});
		if (operation.type === "subscription" && operation.businessAttemptStartedAt !== void 0) trackLegacyBillingEvent({
			operation: "subscription_checkout",
			stage: "failed",
			outcome: "failure",
			tier: operation.tier,
			cycle: operation.cycle,
			checkout_type: operation.checkoutType,
			payment_intent_source: operation.paymentIntentSource,
			billing_op_id: opId,
			failure_category: "poll_timeout",
			duration_ms: now - operation.businessAttemptStartedAt
		});
		else if (operation.type === "topup" && operation.businessAttemptStartedAt !== void 0) trackLegacyBillingEvent({
			operation: "topup",
			stage: "failed",
			outcome: "failure",
			billing_op_id: opId,
			payment_intent_source: operation.paymentIntentSource,
			failure_category: "poll_timeout",
			duration_ms: now - operation.businessAttemptStartedAt
		});
		if (operation.downgradeToPersonal) trackLegacyBillingEvent({
			operation: "downgrade_to_personal",
			stage: "failed",
			outcome: "failure",
			member_removal_count: operation.downgradeToPersonal.memberRemovalCount,
			member_removal_failures: operation.downgradeToPersonal.memberRemovalFailures,
			target_tier: operation.downgradeToPersonal.targetTier,
			failure_category: "poll_timeout",
			duration_ms: now - operation.downgradeToPersonal.startedAt
		});
		if (isPaymentOperation(operation.type)) toast.error(message);
		resolveTerminal(opId);
	}
	/**
	* No caught JS error here — only the backend's free-form `error_message`, if
	* any. `cancel` and zero-payment operations (e.g. downgrade-to-personal,
	* which removes members / changes tier but never touches a card) can't be a
	* provider decline, so they're always an api rejection. For payment-bearing
	* `subscription`/`topup` polls, a message naming a connectivity/system
	* failure isn't a decline either; only fall back to `provider_decline` when
	* the backend gave no more specific signal.
	*/
	function categorizePollFailure(type, errorMessage, isZeroPaymentOperation) {
		if (!isPaymentOperation(type) || isZeroPaymentOperation) return "api_rejected";
		if (errorMessage && /network|connection|unreachable/i.test(errorMessage)) return "network";
		return "provider_decline";
	}
	function failureMessage(type) {
		if (type === "retention") return t("subscription.retentionOffer.failed");
		if (type === "subscription") return t("billingOperation.subscriptionFailed");
		if (type === "topup") return t("billingOperation.topupFailed");
		return t("billingOperation.cancelFailed");
	}
	function billingFailureDetail(type, errorMessage, recovery) {
		const detailKey = errorMessage && FAILURE_DETAIL_KEYS.get(errorMessage);
		if (detailKey) return t(detailKey);
		if (errorMessage === "subscribe_method_not_chargeable_off_session" && recovery) return t("billingOperation.methodNotChargeableOffSessionDetail");
		if (recovery?.action === "authenticate_payment") return t(recovery.retryable === false ? "billingOperation.authenticatePaymentBlockedDetail" : "billingOperation.authenticatePaymentDetail");
		if (type === "subscription") return t("billingOperation.subscriptionFailedDetail");
		if (type === "topup" && errorMessage) return t("credits.topUp.unknownError");
		return errorMessage;
	}
	function timeoutMessage(type) {
		if (type === "retention") return t("subscription.retentionOffer.unconfirmed");
		if (type === "subscription") return t("billingOperation.subscriptionTimeout");
		if (type === "topup") return t("billingOperation.topupTimeout");
		return t("billingOperation.cancelTimeout");
	}
	function resolveTerminal(opId) {
		const resolve = terminalResolvers.get(opId);
		const operation = operations.value.get(opId);
		if (resolve && operation) resolve(operation);
		terminalResolvers.delete(opId);
		terminalPromises.delete(opId);
	}
	function updateOperationStatus(opId, status, errorMessage) {
		const operation = operations.value.get(opId);
		if (!operation) return;
		const updated = {
			...operation,
			status,
			errorMessage,
			actionUrl: null,
			paymentMethodUrl: null,
			authenticationState: null,
			canRetryAuthentication: false,
			isAuthenticating: false
		};
		operations.value = new Map(operations.value).set(opId, updated);
	}
	function cleanup(opId) {
		const timeoutId = timeouts.get(opId);
		if (timeoutId) {
			clearTimeout(timeoutId);
			timeouts.delete(opId);
		}
		intervals.delete(opId);
		waitingWithoutActionSince.delete(opId);
		progressToastsAwaitingFirstRead.delete(opId);
		dismissedProgressToasts.delete(opId);
		const progressToast = progressToasts.get(opId);
		if (progressToast) {
			toast.dismiss(progressToast.id);
			progressToasts.delete(opId);
		}
	}
	function clearOperation(opId) {
		cleanup(opId);
		generations.delete(opId);
		const newMap = new Map(operations.value);
		newMap.delete(opId);
		operations.value = newMap;
		terminalResolvers.delete(opId);
		terminalPromises.delete(opId);
	}
	function dismissOperation(opId) {
		updateOperation(opId, { dismissed: true });
	}
	return {
		operations,
		hasPendingOperations,
		isSettingUp,
		isAddingCredits,
		subscriptionActionOperation,
		topupActionOperation,
		getOperation,
		startOperation,
		clearOperation,
		dismissOperation
	};
});
// src/platform/billing/composables/useSubscriptionRail.ts
/**
* Which rail cancel, resubscribe and the payment portal run on. Null is the
* legacy path.
*
* Read once at the start of an action and held for the whole of it, for the
* same reason as `useTopupOperation`: a flag flip mid-flow must not issue on
* one rail and observe the result on the other.
*/
function useSubscriptionRail() {
	const { flags } = useFeatureFlags();
	return flags.billingSdkRailEnabled ? useBillingSdkStore() : null;
}
/**
* The pending subscription operation as the billing surfaces read it, from
* whichever rail owns it. The reads are the commands' other half: an operation
* issued on the SDK rail is driven by the lifecycle, so a surface reading the
* legacy store describes one nothing is writing.
*/
function useSubscriptionOperationView() {
	const { flags } = useFeatureFlags();
	const sdkStore = flags.billingSdkRailEnabled ? useBillingSdkStore() : null;
	const operationStore = useBillingOperationStore();
	return {
		isSettingUp: computed(() => sdkStore ? sdkStore.isSettingUp : operationStore.isSettingUp),
		subscriptionActionUrl: computed(() => (sdkStore ?? operationStore).subscriptionActionOperation?.actionUrl ?? null)
	};
}
// src/platform/billing/subscribeInput.ts
function subscribeInputFrom(planSlug, options = {}) {
	return {
		plan_slug: planSlug,
		confirmation_token: options.confirmationToken || void 0,
		saved_payment_method_id: options.savedPaymentMethodId || void 0,
		promotion_code: options.promotionCode,
		quote_id: options.quoteId,
		quote_version: options.quoteVersion,
		return_url: options.returnUrl,
		cancel_url: options.cancelUrl,
		team_credit_stop_id: options.teamCreditStopId,
		billing_cycle: options.billingCycle,
		confirm_reactivation: options.confirmReactivation,
		proration_at: options.prorationAt
	};
}
// src/platform/billing/composables/useWorkspaceBilling.ts
var CancellationScopeChangedError = class extends Error {
	constructor(message) {
		super(message);
		this.name = "CancellationScopeChangedError";
	}
};
function assertCancellationScopeCurrent(isScopeCurrent) {
	if (isScopeCurrent()) return;
	throw new CancellationScopeChangedError(t("subscription.cancelDialog.workspaceChanged"));
}
/**
* Which client path resumes a recovered operation. Exhaustive on purpose: the
* two-way check this replaces sent anything that was not `topup` down the
* subscription path, which covers the customer's real plan with a "setting up
* your subscription" spinner until the operation settles.
*/
function resumeModeFor(type) {
	switch (type) {
		case "topup": return "topup";
		case "subscription": return "subscription";
		case void 0: return "subscription";
		default:
			reportError(/* @__PURE__ */ new Error(`Unknown pending billing op type: ${JSON.stringify(type)}`), {
				surface: "workspace",
				errorType: "billing_unknown_resume_mode"
			});
			return "subscription";
	}
}
/**
* Whether a rejection means the subscription already holds the state the caller
* asked for. The request did nothing, but the user's intent is satisfied, so
* surfacing it as a failure would report a problem that does not exist — most
* visibly when a request succeeds and its response is lost, and the retry is
* then refused.
*
* The 4xx check keeps a server fault that happens to echo one of these codes
* from being swallowed as success.
*/
function isAlreadyInRequestedState(err, code) {
	return err instanceof WorkspaceApiError && err.code === code && err.status !== void 0 && err.status >= 400 && err.status < 500;
}
/**
* Refreshes local state after a no-op, without letting the refresh overturn the
* outcome. The desired state already holds on the server, so a failed read must
* not turn it back into a reported failure — which is exactly what would happen
* on the flaky network that caused the no-op in the first place.
*/
async function resyncQuietly(refresh) {
	try {
		await refresh();
	} catch {}
}
/** The SDK rail refusing an action, distinct from any value it could return. */
var DECLINED = Symbol("subscription rail declined");
function previewSubscribeInputFrom(planSlug, options = {}) {
	return {
		planSlug,
		...options.promotionCode === void 0 ? {} : { promotionCode: options.promotionCode },
		...options.teamCreditStopId === void 0 ? {} : { teamCreditStopId: options.teamCreditStopId }
	};
}
function seatCapacityFrom(status) {
	if (typeof status.max_seats === "number" && Number.isInteger(status.max_seats) && status.max_seats >= 0 && typeof status.occupied_seats === "number" && Number.isInteger(status.occupied_seats) && status.occupied_seats >= 0) return {
		maxSeats: status.max_seats,
		occupiedSeats: status.occupied_seats
	};
	return null;
}
function useWorkspaceBilling() {
	const billingPlans = useBillingPlans();
	const billingOperationStore = useBillingOperationStore();
	const workspaceStore = useWorkspaceIdentity();
	const telemetry = useTelemetry();
	const { flags } = useFeatureFlags();
	const isInitialized = ref(false);
	const isLoading = ref(false);
	const error = ref(null);
	const lastBalanceReadFailed = ref(false);
	const statusData = shallowRef(null);
	const statusReadAuthoritative = ref(true);
	let adoption = Promise.resolve(false);
	const seatCapacity = shallowRef(null);
	const balanceData = shallowRef(null);
	const latestBillingReadIds = {
		status: 0,
		balance: 0
	};
	const canAccessSubscriptionFeatures = computed(() => statusData.value?.is_active ?? false);
	const isFreeTier = computed(() => statusData.value?.subscription_tier === "FREE");
	const subscription = computed(() => {
		const status = statusData.value;
		if (!status) return null;
		return {
			isActive: status.is_active,
			tier: status.subscription_tier ?? null,
			duration: status.subscription_duration ?? null,
			planSlug: status.plan_slug ?? null,
			scheduledChange: status.scheduled_change ?? null,
			renewalDate: status.renewal_date ?? null,
			endDate: status.cancel_at ?? null,
			endedAt: status.ended_at,
			isCancelled: status.subscription_status === "canceled",
			hasFunds: status.has_funds,
			agentHasFunds: status.scoped_effective_has_funds?.agent ?? status.has_funds,
			agentScopedHasFunds: status.scoped_has_funds?.agent,
			agentScopedHasFundsAuthoritative: statusReadAuthoritative.value && status.billing_rail !== void 0
		};
	});
	const balance = computed(() => {
		const data = balanceData.value;
		if (!data) return null;
		return {
			amountMicros: data.amount_micros,
			currency: data.currency,
			effectiveBalanceMicros: data.effective_balance_micros ?? data.amount_micros,
			effectiveBalanceAuthoritative: data.effective_balance_authoritative,
			pendingChargesCents: data.pending_charges_cents ?? data.pending_charges_micros,
			prepaidBalanceMicros: data.prepaid_balance_micros ?? 0,
			cloudCreditBalanceMicros: data.cloud_credit_balance_micros ?? 0,
			cloudCreditDisplayBalanceCents: data.cloud_credit_display_balance_cents,
			suggestedTopupAmountCents: data.suggested_topup_amount_cents,
			minTopupCents: data.min_topup_cents,
			minTopupCredits: data.min_topup_credits,
			maxTopupCents: data.max_topup_cents,
			maxTopupCredits: data.max_topup_credits,
			lowBalance: data.low_balance
		};
	});
	const billingStatus = computed(() => statusData.value?.billing_status ?? null);
	const subscriptionStatus = computed(() => statusData.value?.subscription_status ?? null);
	const subscriptionState = computed(() => statusData.value?.subscription_state ?? null);
	const tier = computed(() => statusData.value?.subscription_tier ?? null);
	const renewalDate = computed(() => statusData.value?.renewal_date ?? null);
	const renewalInvoice = computed(() => statusData.value?.renewal_invoice ?? null);
	const periodCreditGrant = computed(() => statusData.value?.period_credit_grant ?? null);
	const nextCreditRefillAt = computed(() => statusData.value?.next_credit_refill_at ?? null);
	const plans = computed(() => billingPlans.plans.value);
	const currentPlanSlug = computed(() => statusData.value?.plan_slug ?? billingPlans.currentPlanSlug.value);
	const teamCreditStops = computed(() => billingPlans.teamCreditStops.value);
	const subscriptionPaymentRecovery = computed(() => billingPlans.subscriptionPaymentRecovery.value);
	const statusPaymentRecovery = computed(() => statusData.value?.subscription_payment_recovery ?? null);
	const currentTeamCreditStop = computed(() => statusData.value?.team_credit_stop ?? null);
	const maxSeats = computed(() => seatCapacity.value?.maxSeats ?? null);
	const occupiedSeats = computed(() => seatCapacity.value?.occupiedSeats ?? null);
	watch(() => workspaceStore.activeWorkspace?.id, () => {
		seatCapacity.value = null;
	});
	async function initialize() {
		if (isInitialized.value) return;
		isLoading.value = true;
		error.value = null;
		try {
			await Promise.all([
				fetchStatus(),
				fetchBalance(),
				fetchPlans()
			]);
			if (isFreeTier.value && balance.value?.amountMicros === 0) await fetchBalance();
			isInitialized.value = true;
		} catch (err) {
			error.value = err instanceof Error ? err.message : "Failed to initialize billing";
			throw err;
		} finally {
			isLoading.value = false;
		}
	}
	async function resumePendingOperation(status) {
		if (!status.pending_billing_op_id) return false;
		if (billingOperationStore.getOperation(status.pending_billing_op_id)) return true;
		if (flags.billingSdkRailEnabled) return useBillingSdkStore().recover().catch(() => false);
		billingOperationStore.startOperation(status.pending_billing_op_id, resumeModeFor(status.pending_billing_op_type), { resumed: true }, status.action_url);
		return true;
	}
	function isStaleBillingRead(billingResource, requestId, workspaceId) {
		return requestId !== latestBillingReadIds[billingResource] || workspaceId !== workspaceStore.activeWorkspace?.id;
	}
	async function readAndAdoptPendingOperation() {
		await fetchStatus();
		return adoption;
	}
	function adoptStatus(status) {
		seatCapacity.value = seatCapacityFrom(status);
		statusData.value = status;
		statusReadAuthoritative.value = true;
		adoption = resumePendingOperation(status);
	}
	async function fetchStatusFresh(options) {
		adoption = Promise.resolve(false);
		const requestId = ++latestBillingReadIds.status;
		const workspaceId = workspaceStore.activeWorkspace?.id;
		const rail = useBillingReadRail();
		isLoading.value = true;
		error.value = null;
		try {
			const status = rail ? await readOnRail(() => rail.readStatus(options), "getBillingStatus") : await billingApi.getBillingStatus();
			if (status === void 0 || isStaleBillingRead("status", requestId, workspaceId)) return false;
			adoptStatus(status);
			return true;
		} catch (err) {
			if (requestId === latestBillingReadIds.status) {
				statusReadAuthoritative.value = false;
				error.value = err instanceof Error ? err.message : "Failed to fetch billing status";
			}
			throw err;
		} finally {
			if (requestId === latestBillingReadIds.status) isLoading.value = false;
		}
	}
	async function fetchStatus(options) {
		await fetchStatusFresh(options);
	}
	async function fetchBalance(options) {
		const requestId = ++latestBillingReadIds.balance;
		const workspaceId = workspaceStore.activeWorkspace?.id;
		const rail = useBillingReadRail();
		isLoading.value = true;
		error.value = null;
		try {
			const balance = rail ? await readOnRail(() => rail.readBalance(options), "getBillingBalance") : await billingApi.getBillingBalance();
			if (balance !== void 0 && !isStaleBillingRead("balance", requestId, workspaceId)) {
				balanceData.value = balance;
				lastBalanceReadFailed.value = false;
			}
		} catch (err) {
			if (isStaleBillingRead("balance", requestId, workspaceId)) return;
			lastBalanceReadFailed.value = true;
			error.value = err instanceof Error ? err.message : "Failed to fetch balance";
			throw err;
		} finally {
			if (requestId === latestBillingReadIds.balance) isLoading.value = false;
		}
	}
	async function retryBillingRead(fetchBillingResource, billingResource) {
		const firstAttempt = fetchBillingResource();
		const firstRequestId = latestBillingReadIds[billingResource];
		try {
			await firstAttempt;
			return {
				failed: false,
				requestId: firstRequestId
			};
		} catch {
			if (firstRequestId !== latestBillingReadIds[billingResource]) return {
				failed: false,
				requestId: firstRequestId
			};
		}
		const retry = fetchBillingResource();
		const retryRequestId = latestBillingReadIds[billingResource];
		try {
			await retry;
			return {
				failed: false,
				requestId: retryRequestId
			};
		} catch {
			return {
				failed: retryRequestId === latestBillingReadIds[billingResource],
				requestId: retryRequestId
			};
		}
	}
	async function reconcileBillingStateAfterSubscribe() {
		const [statusResult, balanceResult] = await Promise.all([retryBillingRead(fetchStatus, "status"), retryBillingRead(fetchBalance, "balance")]);
		const statusFailed = statusResult.failed && statusResult.requestId === latestBillingReadIds.status;
		const balanceFailed = balanceResult.failed && balanceResult.requestId === latestBillingReadIds.balance;
		if (statusFailed || balanceFailed) error.value = "Subscription succeeded, but billing state refresh failed";
	}
	async function subscribe(planSlug, options) {
		const rail = useSubscriptionRail();
		const attemptStartedAt = options?.attemptStartedAt;
		if (rail?.subscriptionRouteAvailable) {
			const response = await onSubscriptionRail(() => rail.subscribe(subscribeInputFrom(planSlug, options), { callerStarted: attemptStartedAt !== void 0 }));
			if (response !== DECLINED) return response;
			if (attemptStartedAt !== void 0) {
				telemetry?.trackBillingEvent({
					operation: "operation",
					stage: "failed",
					outcome: "failure",
					operation_type: "subscription",
					billing_client: "sdk",
					failure_category: "api_rejected",
					duration_ms: Date.now() - attemptStartedAt
				});
				telemetry?.trackBillingEvent({
					operation: "operation",
					stage: "started",
					outcome: "pending",
					operation_type: "subscription",
					billing_client: "legacy"
				});
			}
		}
		isLoading.value = true;
		error.value = null;
		try {
			const response = await billingApi.subscribe(planSlug, options);
			isLoading.value = false;
			reconcileBillingStateAfterSubscribe();
			return response;
		} catch (err) {
			error.value = err instanceof Error ? err.message : "Failed to subscribe";
			isLoading.value = false;
			throw err;
		}
	}
	async function previewSubscribe(planSlug, options) {
		const rail = useSubscriptionRail();
		if (rail) {
			const quote = await onSubscriptionRail(() => rail.previewSubscribe(previewSubscribeInputFrom(planSlug, options)));
			if (quote !== DECLINED) return quote;
		}
		isLoading.value = true;
		error.value = null;
		try {
			return await billingApi.previewSubscribe(planSlug, options);
		} catch (err) {
			error.value = err instanceof Error ? err.message : "Failed to preview subscription";
			throw err;
		} finally {
			isLoading.value = false;
		}
	}
	let stopPortalReturnRefresh = null;
	function refreshOnPortalReturn() {
		stopPortalReturnRefresh?.();
		stopPortalReturnRefresh = registerRefreshOnReturn(() => Promise.allSettled([
			fetchStatus(),
			fetchBalance(),
			useBillingCapabilities().refresh()
		]));
	}
	if (getCurrentScope()) onScopeDispose(() => {
		stopPortalReturnRefresh?.();
	});
	/**
	* Runs one action on the SDK rail and reports into this adapter's own
	* state. `DECLINED` means the routes are not deployed on this backend, so
	* the caller runs its legacy path.
	*/
	async function onSubscriptionRail(run) {
		isLoading.value = true;
		error.value = null;
		try {
			const outcome = await run();
			if (outcome.status === "unavailable") return DECLINED;
			if (outcome.status === "error") {
				error.value = outcome.error.message;
				throw outcome.error;
			}
			return outcome.value;
		} finally {
			isLoading.value = false;
		}
	}
	function reportBillingTabBlocked() {
		useToast().warning(t("g.warning"), { description: t("subscription.billingTabBlocked") });
	}
	function reportBillingPortalUnavailable() {
		useToast().error(t("g.error"), { description: t("subscription.billingPortalUnavailable") });
	}
	/** The rail's portal URL, or the legacy client's when the rail declines. */
	async function requestPortalUrl() {
		const rail = useSubscriptionRail();
		if (rail) {
			const url = await onSubscriptionRail(() => rail.openPaymentPortal(window.location.href));
			if (url !== DECLINED) return {
				url,
				billingClient: "sdk"
			};
		}
		isLoading.value = true;
		error.value = null;
		try {
			const returnUrl = window.location.href;
			return {
				url: (await billingApi.getPaymentPortalUrl(returnUrl)).url || void 0,
				billingClient: "legacy"
			};
		} catch (err) {
			error.value = err instanceof Error ? err.message : "Failed to open billing portal";
			throw err;
		} finally {
			isLoading.value = false;
		}
	}
	async function manageSubscription() {
		error.value = null;
		const hosted = openHostedBillingTabOutcome("payment-methods");
		if (hosted === "opened") return { ok: true };
		if (hosted === "blocked") {
			reportBillingTabBlocked();
			return {
				ok: false,
				reason: "blocked"
			};
		}
		const portal = createBillingPortalReporter(telemetry, "manage_subscription");
		const portalTab = reserveBillingTab();
		if (!portalTab) {
			portal.blocked();
			reportBillingTabBlocked();
			return {
				ok: false,
				reason: "blocked"
			};
		}
		try {
			const { url, billingClient } = await requestPortalUrl();
			if (!url) {
				portal.failed(void 0, billingClient);
				portalTab.close();
				reportBillingPortalUnavailable();
				return {
					ok: false,
					reason: "missing_url"
				};
			}
			portalTab.navigate(url);
			portal.opened(billingClient);
			refreshOnPortalReturn();
			return { ok: true };
		} catch (err) {
			portalTab.close();
			portal.failed(err);
			throw err;
		}
	}
	async function cancelSubscription(isScopeCurrent = () => true) {
		assertCancellationScopeCurrent(isScopeCurrent);
		const attemptStartedAt = Date.now();
		const rail = useSubscriptionRail();
		const trackCancelStarted = (billingClient) => telemetry?.trackBillingEvent({
			operation: "operation",
			stage: "started",
			outcome: "pending",
			operation_type: "cancel",
			billing_client: billingClient
		});
		const trackCancelSucceeded = (billingClient) => telemetry?.trackBillingEvent({
			operation: "operation",
			stage: "succeeded",
			outcome: "success",
			operation_type: "cancel",
			billing_client: billingClient,
			duration_ms: Date.now() - attemptStartedAt
		});
		const trackCancelFailed = (failureCategory, billingClient) => telemetry?.trackBillingEvent({
			operation: "operation",
			stage: "failed",
			outcome: "failure",
			operation_type: "cancel",
			billing_client: billingClient,
			failure_category: failureCategory,
			duration_ms: Date.now() - attemptStartedAt
		});
		if (rail?.subscriptionRouteAvailable) {
			trackCancelStarted("sdk");
			const settled = await onSubscriptionRail(() => rail.cancelSubscription()).catch((err) => {
				if (!(err instanceof SettledOperationError)) trackCancelFailed(categorizeBillingApiError(err), "sdk");
				throw err;
			});
			if (settled !== DECLINED) {
				if (!settled.operationObserved) trackCancelSucceeded("sdk");
				return;
			}
			trackCancelFailed("api_rejected", "sdk");
		}
		assertCancellationScopeCurrent(isScopeCurrent);
		trackCancelStarted("legacy");
		isLoading.value = true;
		error.value = null;
		let billingOpId;
		try {
			billingOpId = (await billingApi.cancelSubscription()).billing_op_id;
			const operation = await billingOperationStore.startOperation(billingOpId, "cancel", { attemptStartedAt });
			if (operation.status !== "succeeded") throw new Error(operation.errorMessage ?? "Failed to cancel subscription");
		} catch (err) {
			if (isAlreadyInRequestedState(err, "ALREADY_CANCELED")) {
				await resyncQuietly(fetchStatus);
				error.value = null;
				trackCancelSucceeded("legacy");
				return;
			}
			if (billingOpId === void 0) trackCancelFailed(categorizeBillingApiError(err), "legacy");
			error.value = err instanceof Error ? err.message : "Failed to cancel subscription";
			throw err;
		} finally {
			isLoading.value = false;
		}
	}
	async function resubscribe(_options) {
		const rail = useSubscriptionRail();
		if (rail && await onSubscriptionRail(() => rail.resubscribe()) !== DECLINED) return;
		isLoading.value = true;
		error.value = null;
		try {
			const response = await billingApi.resubscribe();
			await Promise.allSettled([fetchStatus(), fetchBalance()]);
			if (response.status === "pending") {
				const operation = await billingOperationStore.startOperation(response.billing_op_id, "subscription");
				if (operation.status !== "succeeded") throw new Error(operation.errorMessage ?? "Failed to resubscribe");
				await Promise.allSettled([fetchStatus(), fetchBalance()]);
			}
		} catch (err) {
			if (isAlreadyInRequestedState(err, "NOT_SCHEDULED_FOR_CANCELLATION")) {
				await resyncQuietly(() => Promise.allSettled([fetchStatus(), fetchBalance()]));
				error.value = null;
				return;
			}
			error.value = err instanceof Error ? err.message : "Failed to resubscribe";
			throw err;
		} finally {
			isLoading.value = false;
		}
	}
	async function topup(amountCents) {
		isLoading.value = true;
		error.value = null;
		try {
			return await billingApi.createTopup(amountCents, crypto.randomUUID());
		} catch (err) {
			error.value = err instanceof Error ? err.message : "Failed to top up credits";
			throw err;
		} finally {
			isLoading.value = false;
		}
	}
	async function fetchPlans() {
		isLoading.value = true;
		error.value = null;
		try {
			await billingPlans.fetchPlans();
			if (billingPlans.error.value) error.value = billingPlans.error.value;
		} finally {
			isLoading.value = false;
		}
	}
	return {
		isInitialized,
		subscription,
		balance,
		plans,
		currentPlanSlug,
		teamCreditStops,
		subscriptionPaymentRecovery,
		statusPaymentRecovery,
		currentTeamCreditStop,
		maxSeats,
		occupiedSeats,
		isLoading,
		error,
		balanceReadFailed: computed(() => lastBalanceReadFailed.value),
		canAccessSubscriptionFeatures,
		isFreeTier,
		billingStatus,
		subscriptionStatus,
		subscriptionState,
		tier,
		renewalDate,
		renewalInvoice,
		periodCreditGrant,
		nextCreditRefillAt,
		readAndAdoptPendingOperation,
		initialize,
		fetchStatus,
		fetchStatusFresh,
		fetchBalance,
		subscribe,
		previewSubscribe,
		manageSubscription,
		cancelSubscription,
		resubscribe,
		topup,
		fetchPlans
	};
}
// src/platform/billing/composables/useBillingContext.ts
var LEGACY_TEAM_PLAN_SLUG_PREFIX = "team-";
var PER_CREDIT_TEAM_PLAN_SLUG_PREFIX = "team_per_credit_";
var ROUTING_WAIT_TIMEOUT_MS = 1e4;
var BillingRoutingUnavailableError = class extends Error {};
var BillingWorkspaceChangedError = class extends Error {};
function isTeamPlanSlug(planSlug) {
	const normalizedSlug = planSlug?.toLowerCase();
	return normalizedSlug?.startsWith(LEGACY_TEAM_PLAN_SLUG_PREFIX) === true || normalizedSlug?.startsWith(PER_CREDIT_TEAM_PLAN_SLUG_PREFIX) === true;
}
/**
* Unified billing context over workspace billing.
*
* - Workspace not loaded yet (`unknown`): reads are empty and no billing call
*   is made until routing is known
*
* The context automatically initializes when the workspace changes and provides
* a unified interface for subscription status, balance, and billing actions.
*
* @example
* ```typescript
* import { formatCreditsFromCents } from '@/base/credits/comfyCredits'
*
* const {
*   type,
*   subscription,
*   balance,
*   isInitialized,
*   initialize,
*   subscribe
* } = useBillingContext()
*
* // Wait for initialization
* await initialize()
*
* // Check subscription status
* if (subscription.value?.isActive) {
*   console.log(`Tier: ${subscription.value.tier}`)
* }
*
* // Check balance (the *Micros fields are cents - see BalanceInfo)
* if (balance.value) {
*   const credits = formatCreditsFromCents({ cents: balance.value.amountMicros })
*   console.log(`Balance: ${credits} credits`)
* }
* ```
*/
function useBillingContextInternal() {
	const store = useWorkspaceIdentity();
	const { type } = useBillingRouting();
	const workspaceBillingRef = shallowRef(null);
	const getWorkspaceBilling = () => {
		if (!workspaceBillingRef.value) workspaceBillingRef.value = useWorkspaceBilling();
		return workspaceBillingRef.value;
	};
	let freshStatusReadOwed = false;
	const isInitialized = ref(false);
	const isLoading = ref(false);
	const error = ref(null);
	const activeContext = computed(() => getWorkspaceBilling());
	const subscription = computed(() => toValue(activeContext.value.subscription));
	const balance = computed(() => toValue(activeContext.value.balance));
	const plans = computed(() => toValue(activeContext.value.plans));
	const balanceReadFailed = computed(() => toValue(activeContext.value.balanceReadFailed));
	const currentPlanSlug = computed(() => toValue(activeContext.value.currentPlanSlug));
	const teamCreditStops = computed(() => toValue(activeContext.value.teamCreditStops));
	const subscriptionPaymentRecovery = computed(() => toValue(activeContext.value.subscriptionPaymentRecovery));
	const statusPaymentRecovery = computed(() => toValue(activeContext.value.statusPaymentRecovery));
	const currentTeamCreditStop = computed(() => toValue(activeContext.value.currentTeamCreditStop));
	const maxSeats = computed(() => toValue(activeContext.value.maxSeats));
	const occupiedSeats = computed(() => toValue(activeContext.value.occupiedSeats));
	const canAccessSubscriptionFeatures = computed(() => type.value === "unknown" ? true : toValue(activeContext.value.canAccessSubscriptionFeatures));
	const isFreeTier = computed(() => subscription.value?.tier === "FREE");
	useFreeTierQuota();
	useRemoteConfigStore();
	const canRunWorkflows = computed(() => canAccessSubscriptionFeatures.value && (!isFreeTier.value || true));
	const showsSubscribeToRunPrompt = computed(() => isInitialized.value && !canRunWorkflows.value);
	const isLegacyTeamPlan = computed(() => type.value === "workspace" && canAccessSubscriptionFeatures.value && !isFreeTier.value && currentTeamCreditStop.value === null && (currentPlanSlug.value?.toLowerCase().startsWith(LEGACY_TEAM_PLAN_SLUG_PREFIX) ?? false));
	const isTeamPlan = computed(() => type.value === "workspace" && (currentTeamCreditStop.value !== null || isTeamPlanSlug(currentPlanSlug.value)));
	const billingStatus = computed(() => toValue(activeContext.value.billingStatus));
	const subscriptionStatus = computed(() => toValue(activeContext.value.subscriptionStatus));
	const subscriptionState = computed(() => toValue(activeContext.value.subscriptionState));
	const tier = computed(() => toValue(activeContext.value.tier));
	const renewalDate = computed(() => toValue(activeContext.value.renewalDate));
	const renewalInvoice = computed(() => toValue(activeContext.value.renewalInvoice));
	const periodCreditGrant = computed(() => toValue(activeContext.value.periodCreditGrant));
	const nextCreditRefillAt = computed(() => toValue(activeContext.value.nextCreditRefillAt));
	function getMaxSeats(tierKey) {
		if (type.value !== "workspace") return 1;
		const apiTier = KEY_TO_TIER[tierKey];
		return plans.value.find((p) => p.tier === apiTier && p.duration === "MONTHLY")?.max_seats ?? getTierFeatures(tierKey).maxMembers;
	}
	watch(subscription, (sub) => {
		if (!sub) return;
		if (!store.activeWorkspaceId) return;
		useWorkspaceBillingStateStore().updateSummary(store.activeWorkspaceId, {
			isSubscribed: sub.isActive && !sub.isCancelled,
			subscriptionPlan: sub.planSlug
		});
	}, { immediate: true });
	function resetBillingState() {
		workspaceBillingRef.value = null;
		isInitialized.value = false;
		isLoading.value = false;
		error.value = null;
	}
	watch([() => store.activeWorkspace?.id, () => type.value], async ([newWorkspaceId]) => {
		resetBillingState();
		if (!newWorkspaceId) return;
		try {
			await initialize();
		} catch (err) {
			reportError(err, {
				surface: "billing",
				errorType: "error_initializing_billing_context"
			});
		}
		await runOwedFreshStatusRead();
	}, { immediate: true });
	async function runOwedFreshStatusRead() {
		if (!freshStatusReadOwed || type.value === "unknown") return;
		freshStatusReadOwed = false;
		try {
			await activeContext.value.fetchStatus({ fresh: true });
		} catch (err) {
			reportError(err, {
				surface: "agent",
				errorType: "error_refreshing_agent_billing_status"
			});
		}
	}
	async function waitForRouting() {
		if (type.value !== "unknown") return true;
		const workspaceId = store.activeWorkspace?.id;
		try {
			await until(type).not.toBe("unknown", {
				timeout: ROUTING_WAIT_TIMEOUT_MS,
				throwOnTimeout: true
			});
		} catch {
			throw new BillingRoutingUnavailableError(t("auth.webSession.token.unavailable"));
		}
		const currentId = store.activeWorkspace?.id;
		return !workspaceId || currentId === workspaceId;
	}
	async function waitForRoutingInSameWorkspace() {
		if (await waitForRouting()) return;
		throw new BillingWorkspaceChangedError(t("subscription.cancelDialog.workspaceChanged"));
	}
	async function whenRoutingKnown() {
		try {
			return await waitForRouting();
		} catch (err) {
			useErrorHandling().toastErrorHandler(err);
			return false;
		}
	}
	let inFlightInit = null;
	async function initialize() {
		if (isInitialized.value) return;
		if (!await whenRoutingKnown()) return;
		const adapter = activeContext.value;
		if (inFlightInit?.adapter === adapter) return inFlightInit.promise;
		const promise = initializeAdapter(adapter);
		const entry = {
			adapter,
			promise
		};
		inFlightInit = entry;
		try {
			await promise;
		} finally {
			if (inFlightInit === entry) inFlightInit = null;
		}
	}
	async function initializeAdapter(adapter) {
		isLoading.value = true;
		error.value = null;
		try {
			await adapter.initialize();
			if (activeContext.value !== adapter) return;
			isInitialized.value = true;
		} catch (err) {
			if (activeContext.value !== adapter) return;
			error.value = err instanceof Error ? err.message : "Failed to initialize billing";
			throw err;
		} finally {
			if (activeContext.value === adapter) isLoading.value = false;
		}
	}
	function deferFreshReadUntilRoutingKnown(options) {
		freshStatusReadOwed ||= options?.fresh === true;
	}
	async function fetchStatus(options) {
		if (type.value === "unknown") {
			deferFreshReadUntilRoutingKnown(options);
			return;
		}
		return activeContext.value.fetchStatus(options);
	}
	async function fetchStatusFresh(options) {
		if (type.value === "unknown") return false;
		return await activeContext.value.fetchStatusFresh?.(options) ?? false;
	}
	async function fetchBalance(options) {
		if (type.value === "unknown") return;
		return activeContext.value.fetchBalance(options);
	}
	async function reconcileSubscriptionSuccess() {
		if (!await whenRoutingKnown()) return;
		const account = activeContext.value;
		await account.fetchStatus();
		await account.fetchBalance();
	}
	/**
	* Reads the billing status, which resumes any operation the server
	* reports pending. True once that operation was adopted, so a caller
	* watching for a payment taken elsewhere can hand off to its own polling.
	*/
	async function readCheckoutOperation() {
		if (!await whenRoutingKnown()) return false;
		return activeContext.value.readAndAdoptPendingOperation();
	}
	function refreshFor(scope) {
		if (scope === "subscription") return reconcileSubscriptionSuccess();
		return Promise.allSettled([fetchStatus(), fetchBalance()]);
	}
	onScopeDispose(onBillingRefresh(refreshFor));
	onScopeDispose(provideCheckoutOperationReader(readCheckoutOperation));
	async function subscribe(planSlug, options) {
		if (!await whenRoutingKnown()) return;
		return activeContext.value.subscribe(planSlug, options);
	}
	async function previewSubscribe(planSlug, options) {
		if (!await whenRoutingKnown()) return null;
		return activeContext.value.previewSubscribe(planSlug, options);
	}
	async function manageSubscription() {
		if (!await whenRoutingKnown()) return {
			ok: false,
			reason: "routing_unavailable"
		};
		return activeContext.value.manageSubscription();
	}
	async function cancelSubscription(isScopeCurrent) {
		await waitForRoutingInSameWorkspace();
		await activeContext.value.cancelSubscription(isScopeCurrent);
	}
	async function resubscribe(options) {
		await waitForRoutingInSameWorkspace();
		return activeContext.value.resubscribe(options);
	}
	async function topup(amountCents) {
		if (!Number.isInteger(amountCents) || amountCents <= 0 || amountCents % 100 !== 0) throw new Error("Top-up amount must be a positive whole-dollar cent value");
		if (!await whenRoutingKnown()) return;
		return activeContext.value.topup(amountCents);
	}
	async function fetchPlans() {
		if (type.value === "unknown") return;
		return activeContext.value.fetchPlans();
	}
	return {
		type,
		isInitialized,
		subscription,
		balance,
		plans,
		currentPlanSlug,
		teamCreditStops,
		subscriptionPaymentRecovery,
		statusPaymentRecovery,
		currentTeamCreditStop,
		maxSeats,
		occupiedSeats,
		isLoading,
		error,
		balanceReadFailed,
		showsSubscribeToRunPrompt,
		canAccessSubscriptionFeatures,
		canRunWorkflows,
		isFreeTier,
		isLegacyTeamPlan,
		isTeamPlan,
		billingStatus,
		subscriptionStatus,
		subscriptionState,
		tier,
		renewalDate,
		renewalInvoice,
		periodCreditGrant,
		nextCreditRefillAt,
		getMaxSeats,
		initialize,
		fetchStatus,
		fetchStatusFresh,
		fetchBalance,
		reconcileSubscriptionSuccess,
		subscribe,
		previewSubscribe,
		manageSubscription,
		cancelSubscription,
		resubscribe,
		topup,
		fetchPlans,
		whenRoutingKnown
	};
}
var useBillingContext = createSharedComposable(useBillingContextInternal);
export { nodeBadges as C, formatCreditsRangeValue as E, installNodeBadges as S, evaluateNodeDefPricing as T, PURCHASE_REFUSAL_SERVER_CODES as _, useBillingSdkStore as a, useFreeTierQuota as b, UncreditedTopupResponse as c, hostedBillingRoute as d, refreshBillingAccount as f, readBillingErrorCode as g, isBlockedOnCustomerPhase as h, useBillingOperationStore as i, openHostedBillingTab as l, categorizeBillingApiError as m, useSubscriptionOperationView as n, SettledOperationError as o, createBillingPortalReporter as p, useSubscriptionRail as r, billingClientOf as s, useBillingContext as t, hostBillingEnvironment as u, matchesServerCode as v, useNodePricing as w, graphCreditsBadges as x, useBillingRouting as y };
