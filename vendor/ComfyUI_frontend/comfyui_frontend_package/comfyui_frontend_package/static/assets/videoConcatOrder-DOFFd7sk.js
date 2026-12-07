import "./rolldown-runtime-BRpiWFbD.js";
import { Gt as graphScopeOf, Jt as useLinkStore } from "./graphTraversalUtil-DQ0GPUCP.js";
// src/composables/videoConcat/linkedConcatSlots.ts
function linkedConcatSlots(node, source) {
	const graph = node.graph;
	if (!graph) return [];
	const linkStore = useLinkStore();
	const scope = graphScopeOf(graph);
	const prefix = `${source}.`;
	return node.inputs.flatMap((input, slot) => {
		if (!input.name.startsWith(prefix)) return [];
		const link = linkStore.getInputSlotLink(scope, node.id, slot);
		if (!link) return [];
		return [{
			name: input.name.slice(prefix.length),
			linkId: link.id,
			inputName: input.name
		}];
	});
}
// src/composables/videoConcat/videoConcatOrder.ts
function arrangeClips(order, clips) {
	const byName = new Map(clips.map((clip) => [clip.name, clip]));
	const listed = [...new Set(order)].flatMap((name) => {
		const clip = byName.get(name);
		return clip ? [clip] : [];
	});
	return [...listed, ...clips.filter((clip) => !listed.includes(clip))];
}
function translateOrder(order, previous, current) {
	const previousLinkByName = new Map(previous.map((clip) => [clip.name, clip.linkId]));
	const currentNameByLink = new Map(current.map((clip) => [clip.linkId, clip.name]));
	return order.flatMap((name) => {
		const linkId = previousLinkByName.get(name);
		if (linkId === void 0) return [name];
		const renamed = currentNameByLink.get(linkId);
		return renamed === void 0 ? [] : [renamed];
	});
}
function dropIndex(pointerX, tileCenters, draggedIndex) {
	return tileCenters.filter((center, index) => index !== draggedIndex && center < pointerX).length;
}
function moveItem(items, from, to) {
	const next = [...items];
	const [moved] = next.splice(from, 1);
	next.splice(to, 0, moved);
	return next;
}
export { linkedConcatSlots as a, translateOrder as i, dropIndex as n, moveItem as r, arrangeClips as t };
