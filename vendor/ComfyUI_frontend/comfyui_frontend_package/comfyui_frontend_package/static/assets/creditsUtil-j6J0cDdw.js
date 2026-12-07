import "./rolldown-runtime-BRpiWFbD.js";
// packages/shared-frontend-utils/src/creditsUtil.ts
var DEFAULT_NUMBER_FORMAT = {
	minimumFractionDigits: 2,
	maximumFractionDigits: 2
};
var formatNumber = ({ value, locale, options }) => {
	const merged = {
		...DEFAULT_NUMBER_FORMAT,
		...options
	};
	if (typeof merged.maximumFractionDigits === "number" && typeof merged.minimumFractionDigits === "number" && merged.maximumFractionDigits < merged.minimumFractionDigits) merged.minimumFractionDigits = merged.maximumFractionDigits;
	return new Intl.NumberFormat(locale, merged).format(value);
};
var centsToCredits = (cents) => Math.round(cents * 211 / 100);
var usdToCredits = (usd) => Math.round(usd * 211);
var microUsdToCredits = (microUsd) => microUsd * 211 / 1e6;
/**
* True for a real charge below one whole credit. Rounding would report it as 0
* (a free turn) or 1 (more than was charged), so charge displays show "<1".
*/
var isSubCreditCharge = (credits) => credits > 0 && credits < 1;
var creditsToUsd = (credits) => Math.round(credits / 211 * 100) / 100;
var formatCredits = ({ value, locale, numberOptions }) => formatNumber({
	value,
	locale,
	options: numberOptions
});
var formatCreditsFromCents = ({ cents, locale, numberOptions }) => formatCredits({
	value: centsToCredits(cents),
	locale,
	numberOptions
});
var formatUsd = ({ value, locale, numberOptions }) => formatNumber({
	value,
	locale,
	options: numberOptions
});
var formatUsdFromCents = ({ cents, locale, numberOptions }) => formatUsd({
	value: cents / 100,
	locale,
	numberOptions
});
export { formatUsdFromCents as a, usdToCredits as c, formatCreditsFromCents as i, creditsToUsd as n, isSubCreditCharge as o, formatCredits as r, microUsdToCredits as s, centsToCredits as t };
