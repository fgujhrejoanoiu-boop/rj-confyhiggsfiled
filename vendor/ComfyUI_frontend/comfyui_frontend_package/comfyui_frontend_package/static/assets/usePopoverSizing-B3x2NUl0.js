import "./rolldown-runtime-BRpiWFbD.js";
import { P as computed, Wt as toValue } from "./vendor-vue-core-xxWoVcO6.js";
import { i as cva } from "./Button-CoT2AfEN.js";
import { t as useFuse } from "./vendor-vueuse-qu2e9WpZ.js";
// packages/design-system/src/components/select/useSelectSearch.ts
function useSelectSearch(query, options) {
	const { results } = useFuse(query, options, {
		fuseOptions: {
			keys: ["name", "value"],
			threshold: .3
		},
		matchAllWhenSearchEmpty: true
	});
	return computed(() => query.value.trim() ? results.value.map(({ item }) => item) : toValue(options));
}
// packages/design-system/src/select.variants.ts
var selectTriggerVariants = cva({
	base: "relative inline-flex cursor-pointer items-center rounded-lg border-[2.5px] border-solid bg-secondary text-foreground transition-all duration-200 ease-in-out outline-none select-none hover:bg-accent disabled:cursor-default disabled:opacity-30 disabled:hover:bg-secondary",
	variants: {
		size: {
			md: "h-8",
			lg: "h-10"
		},
		border: {
			none: "border-transparent focus-visible:border-border data-[state=open]:border-border",
			active: "border-foreground",
			invalid: "border-destructive"
		}
	},
	defaultVariants: {
		size: "lg",
		border: "none"
	}
});
var selectItemVariants = cva({
	base: "flex cursor-pointer items-center px-2 outline-none hover:bg-accent",
	variants: { layout: {
		multi: "h-10 shrink-0 gap-2 rounded-lg data-highlighted:bg-muted data-highlighted:hover:bg-muted",
		single: "relative w-full justify-between gap-3 rounded-sm py-3 text-sm select-none focus:bg-accent data-[state=checked]:bg-muted data-[state=checked]:hover:bg-muted"
	} },
	defaultVariants: { layout: "multi" }
});
var selectContentClass = "z-overlay overflow-hidden rounded-lg p-2 bg-background text-foreground border border-solid shadow-md data-[state=closed]:animate-out data-[state=open]:animate-in data-[state=closed]:fade-out-0 data-[state=open]:fade-in-0 data-[state=closed]:zoom-out-95 data-[state=open]:zoom-in-95 data-[side=bottom]:slide-in-from-top-2";
var selectDropdownClass = "flex shrink-0 cursor-pointer items-center justify-center pl-3 [&_i]:size-5";
var selectEmptyMessageClass = "px-3 pb-4 text-sm text-muted-foreground";
var selectCountBadgeClass = "flex size-3.5 items-center justify-center rounded-full bg-foreground text-[9px] font-semibold text-background";
function stopEscapeToDocument(event) {
	if (event.key === "Escape") {
		event.stopPropagation();
		event.stopImmediatePropagation();
	}
}
// packages/design-system/src/components/composables/usePopoverSizing.ts
/**
* Composable for managing popover sizing styles
* @param options Popover size configuration
* @returns Computed style object for popover sizing
*/
function usePopoverSizing(options) {
	return computed(() => {
		const { minWidth, maxWidth } = options;
		const style = {};
		if (minWidth) style.minWidth = minWidth;
		if (maxWidth) style.maxWidth = maxWidth;
		return style;
	});
}
export { selectEmptyMessageClass as a, stopEscapeToDocument as c, selectDropdownClass as i, useSelectSearch as l, selectContentClass as n, selectItemVariants as o, selectCountBadgeClass as r, selectTriggerVariants as s, usePopoverSizing as t };
