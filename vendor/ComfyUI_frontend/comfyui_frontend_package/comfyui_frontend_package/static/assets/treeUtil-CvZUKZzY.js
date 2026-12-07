import "./rolldown-runtime-BRpiWFbD.js";
// node_modules/.pnpm/es-toolkit@1.49.0/node_modules/es-toolkit/dist/array/uniq.mjs
/**
* Creates a duplicate-free version of an array.
*
* This function takes an array and returns a new array containing only the unique values
* from the original array, preserving the order of first occurrence.
*
* @template T - The type of elements in the array.
* @param arr - The array to process.
* @returns A new array with only unique values from the original array.
*
* @example
* const array = [1, 2, 2, 3, 4, 4, 5];
* const result = uniq(array);
* // result will be [1, 2, 3, 4, 5]
*/
function uniq(arr) {
	return [...new Set(arr)];
}
// src/utils/treeUtil.ts
function buildTree(items, key) {
	const root = {
		key: "root",
		label: "root",
		children: []
	};
	const map = { root };
	for (const item of items) {
		const keys = key(item);
		let parent = root;
		for (let i = 0; i < keys.length; i++) {
			const k = keys[i];
			if (k === "" && i === keys.length - 1) break;
			const id = parent.key + "/" + k;
			if (!Object.hasOwn(map, id)) {
				const node = {
					key: id,
					label: k,
					leaf: false,
					children: []
				};
				map[id] = node;
				parent.children?.push(node);
			}
			parent = map[id];
		}
		parent.leaf = keys[keys.length - 1] !== "";
		parent.data = item;
	}
	return root;
}
/**
* If a tree root has exactly one non-leaf child folder, promote that
* folder's children up to the root level, removing the redundant layer.
*/
function unwrapTreeRoot(tree) {
	if (tree.children?.length === 1 && !tree.children[0].leaf && (tree.children[0].children?.length ?? 0) > 0) return {
		...tree,
		children: tree.children[0].children
	};
	return tree;
}
function flattenTree(tree) {
	const result = [];
	const stack = [tree];
	while (stack.length) {
		const node = stack.pop();
		if (node.leaf && node.data) result.push(node.data);
		stack.push(...node.children ?? []);
	}
	return result;
}
/**
* Sort the children of the node recursively.
* @param node - The node to sort.
* @param options - The options for sorting.
* @param options.groupLeaf - Whether to group leaf nodes together.
* @returns The sorted node.
*/
function sortedTree(node, { groupLeaf = false } = {}) {
	const newNode = { ...node };
	if (node.children) {
		if (groupLeaf) {
			const folders = node.children.filter((child) => !child.leaf);
			const files = node.children.filter((child) => child.leaf);
			const sortedFolders = folders.sort((a, b) => a.label.localeCompare(b.label));
			const sortedFiles = files.sort((a, b) => a.label.localeCompare(b.label));
			newNode.children = [...sortedFolders.map((folder) => sortedTree(folder, { groupLeaf: true })), ...sortedFiles];
		} else newNode.children = [...node.children].sort((a, b) => a.label.localeCompare(b.label)).map((child) => sortedTree(child, { groupLeaf: false }));
	}
	return newNode;
}
var findNodeByKey = (root, key) => {
	if (root.key === key) return root;
	if (!root.children) return null;
	for (const child of root.children) {
		const result = findNodeByKey(child, key);
		if (result) return result;
	}
	return null;
};
/**
* Deep clone a tree node and its children.
* @param node - The node to clone.
* @returns A deep clone of the node.
*/
function cloneTree(node) {
	const clone = { ...node };
	if (node.children && node.children.length > 0) clone.children = node.children.map((child) => cloneTree(child));
	return clone;
}
/**
* Merge a subtree into the tree.
* @param root - The root of the tree.
* @param subtree - The subtree to merge.
* @returns A new tree with the subtree merged.
*/
var combineTrees = (root, subtree) => {
	const newRoot = cloneTree(root);
	const parent = findNodeByKey(newRoot, subtree.key.slice(0, subtree.key.lastIndexOf("/")));
	if (parent) {
		parent.children ??= [];
		parent.children.push(cloneTree(subtree));
	}
	return newRoot;
};
export { sortedTree as a, flattenTree as i, combineTrees as n, unwrapTreeRoot as o, findNodeByKey as r, uniq as s, buildTree as t };
