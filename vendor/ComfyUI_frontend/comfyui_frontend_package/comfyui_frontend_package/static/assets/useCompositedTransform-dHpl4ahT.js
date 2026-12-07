import "./rolldown-runtime-BRpiWFbD.js";
import { Yr as tryOnScopeDispose } from "./vendor-reka-ui-CdjMsLQH.js";
import { Wt as toValue } from "./vendor-vue-core-xxWoVcO6.js";
// src/renderer/core/layout/transform/useCompositedTransform.ts
/**
* Mirrors an element's transform in a paused animation, so the browser updates
* the compositor directly instead of recompositing the page on each change.
*/
function useCompositedTransform(target) {
	let animation;
	let animatedElement;
	function setTransform(transform) {
		const element = toValue(target);
		if (!element) return;
		element.style.transform = transform;
		const keyframes = [{ transform }, { transform }];
		if (animatedElement === element && animation?.effect instanceof KeyframeEffect) {
			animation.effect.setKeyframes(keyframes);
			return;
		}
		releaseTransform();
		animation = element.animate(keyframes, {
			duration: 1,
			fill: "both"
		});
		animation.pause();
		animatedElement = element;
	}
	function releaseTransform() {
		if (animation) animation.effect = null;
		animation = void 0;
		animatedElement = void 0;
	}
	tryOnScopeDispose(releaseTransform);
	return {
		setTransform,
		releaseTransform
	};
}
export { useCompositedTransform as t };
