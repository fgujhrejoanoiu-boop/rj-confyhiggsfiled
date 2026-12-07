import "./rolldown-runtime-BRpiWFbD.js";
import { t as clamp } from "./clamp-D6K3QEp8.js";
// src/utils/numberUtil.ts
/**
* Clamp a numeric value to an integer percent in the range [0, 100].
*
* @param value Numeric value expected to be a percentage (0-100)
* @returns Integer percent between 0 and 100
*/
var clampPercentInt = (value) => {
	return clamp(Math.round(value ?? 0), 0, 100);
};
/**
* Format a percentage (0-100) using the provided locale with 0 fraction digits.
*
* @param locale BCP-47 locale string
* @param value0to100 Percent value in [0, 100]
* @returns Localized percent string, e.g. "42%"
*/
var formatPercent0 = (locale, value0to100) => {
	const v = clampPercentInt(value0to100);
	return new Intl.NumberFormat(locale, {
		style: "percent",
		maximumFractionDigits: 0
	}).format((v || 0) / 100);
};
/**
* Format an amount given in cents as localized currency. Whole amounts drop the
* fractional part; fractional cents render two decimals so a charge like 66550
* cents shows as "$665.50" instead of being rounded.
*
* @param locale BCP-47 locale string
* @param cents Amount in integer cents
* @param currency ISO 4217 code, in either case (Stripe sends lowercase)
* @returns Localized currency string, e.g. "$665" or "$665.50"
*/
var formatCurrencyCents = (locale, cents, currency) => {
	const hasFractionalCents = cents % 100 !== 0;
	return new Intl.NumberFormat(locale, {
		style: "currency",
		currency: currency.toUpperCase(),
		minimumFractionDigits: hasFractionalCents ? 2 : 0,
		maximumFractionDigits: hasFractionalCents ? 2 : 0
	}).format(cents / 100);
};
/**
* Format a USD amount given in cents as localized currency.
*
* @param locale BCP-47 locale string
* @param cents USD amount in integer cents
* @returns Localized currency string, e.g. "$665" or "$665.50"
*/
var formatUsdCents = (locale, cents) => formatCurrencyCents(locale, cents, "USD");
export { formatUsdCents as i, formatCurrencyCents as n, formatPercent0 as r, clampPercentInt as t };
