import "./rolldown-runtime-BRpiWFbD.js";
import { P as computed, _t as useAttrs } from "./vendor-vue-core-xxWoVcO6.js";
// packages/design-system/src/components/composables/useAttrsClass.ts
/**
* Splits `class` out of `$attrs` so wrappers can merge it with `cn()` onto an
* inner element while the remaining attrs fall through untouched.
*/
function useAttrsClass() {
	const attrs = useAttrs();
	return {
		attrsClass: computed(() => attrs.class),
		attrsWithoutClass: computed(() => {
			const { class: _class, ...rest } = attrs;
			return rest;
		})
	};
}
export { useAttrsClass as t };
