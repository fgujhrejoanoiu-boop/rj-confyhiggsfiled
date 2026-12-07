import "./rolldown-runtime-BRpiWFbD.js";
import { $ as Line, A as BufferGeometry, Bt as TextureLoader, Ct as Points, D as Box3, E as Bone, F as Color, Gt as Vector2, H as FileLoader, K as GridHelper, Kt as Vector3, Mt as SkinnedMesh, Nt as Sphere, Ot as SRGBColorSpace, Q as Light, T as BasicDepthPacking, Vt as TextureSource, X as ImageBitmapLoader, Z as InstancedMesh, _t as OrthographicCamera, a as STLLoader, c as FBXLoader, dt as Mesh, et as LineBasicMaterial, ft as MeshBasicMaterial, gt as Object3D, ht as MeshStandardMaterial, i as PLYLoader, it as Loader, j as Camera, jt as SkeletonHelper, k as BufferAttribute, mt as MeshNormalMaterial, n as SparkRenderer, o as MTLLoader, ot as Material, pt as MeshDepthMaterial, q as Group, rt as LinearSRGBColorSpace, s as GLTFLoader, st as MaterialLoader, tt as LineSegments, wt as PointsMaterial, zt as Texture } from "./vendor-three-C55VgIXk.js";
import { a as registerFaceSizes, c as isBinaryFbx, l as positionAttributeOf, o as matchFbxPolygons, r as QuadWireframeManager, s as readFbxPolygons } from "./ViewHelperManager-C7skGSQW.js";
// packages/viewport3d/src/load3d/materialTextures.ts
function materialTextures(material) {
	return Object.entries(material).filter((entry) => entry[1] instanceof Texture);
}
function setMaterialTexture(material, property, texture) {
	if (!Reflect.set(material, property, texture)) throw new TypeError(`Unable to set material texture ${property}`);
}
// packages/viewport3d/src/load3d/previewTextures.ts
var MAX_PREVIEW_TEXTURE_SIZE = 2048;
var fullResolutionSources = /* @__PURE__ */ new WeakMap();
var decodeQueue = Promise.resolve();
function enqueueDecode(task) {
	const run = decodeQueue.then(task);
	decodeQueue = run.catch(() => void 0);
	return run;
}
function previewTextureSize(width, height, maxSize = MAX_PREVIEW_TEXTURE_SIZE) {
	const longest = Math.max(width, height);
	if (longest <= maxSize) return null;
	const scale = maxSize / longest;
	return {
		width: Math.max(1, Math.round(width * scale)),
		height: Math.max(1, Math.round(height * scale))
	};
}
async function decodePreviewBitmap(blob, options) {
	const decodeOptions = {
		...options,
		colorSpaceConversion: "none"
	};
	const full = await createImageBitmap(blob, decodeOptions);
	const size = previewTextureSize(full.width, full.height);
	if (!size) return full;
	try {
		const preview = await createImageBitmap(full, {
			premultiplyAlpha: options.premultiplyAlpha,
			colorSpaceConversion: "none",
			resizeWidth: size.width,
			resizeHeight: size.height,
			resizeQuality: "high"
		});
		fullResolutionSources.set(preview, {
			blob,
			options: decodeOptions
		});
		return preview;
	} finally {
		full.close();
	}
}
var PreviewImageBitmapLoader = class extends ImageBitmapLoader {
	load(url, onLoad, _onProgress, onError) {
		const resolved = this.manager.resolveURL(this.path + url);
		const init = {
			credentials: this.crossOrigin === "anonymous" ? "same-origin" : "include",
			headers: this.requestHeader,
			signal: this.manager.abortController.signal
		};
		const options = { ...this.options };
		this.manager.itemStart(resolved);
		fetch(resolved, init).then((response) => response.blob()).then((blob) => enqueueDecode(() => decodePreviewBitmap(blob, options))).then((bitmap) => onLoad?.(bitmap), (error) => {
			onError?.(error);
			this.manager.itemError(resolved);
		}).finally(() => this.manager.itemEnd(resolved));
	}
};
function previewTexturesPlugin(parser) {
	const current = parser.textureLoader;
	if (current instanceof ImageBitmapLoader) parser.textureLoader = new PreviewImageBitmapLoader(current.manager).setOptions(current.options).setCrossOrigin(current.crossOrigin).setRequestHeader(current.requestHeader);
	return { name: "COMFY_preview_textures" };
}
function fullResolutionSourceOf(texture) {
	return texture.image instanceof ImageBitmap ? fullResolutionSources.get(texture.image) : void 0;
}
function renderablesOf(model) {
	const renderables = [];
	model.traverse((child) => {
		if (child instanceof Mesh || child instanceof Points || child instanceof Line) renderables.push(child);
	});
	return renderables;
}
async function withFullResolutionTextures(model, task) {
	const restoredImages = /* @__PURE__ */ new Map();
	const restoredTextures = /* @__PURE__ */ new Map();
	const restoredMaterials = /* @__PURE__ */ new Map();
	const fullImage = async (source) => {
		const cached = restoredImages.get(source);
		if (cached) return cached;
		const full = new TextureSource(await createImageBitmap(source.blob, source.options));
		restoredImages.set(source, full);
		return full;
	};
	const restoreTexture = async (texture, source) => {
		const known = restoredTextures.get(texture);
		if (known) return known;
		const full = texture.clone();
		full.source = await fullImage(source);
		restoredTextures.set(texture, full);
		return full;
	};
	const restoreMaterial = async (material) => {
		const known = restoredMaterials.get(material);
		if (known) return known;
		const restorable = materialTextures(material).flatMap(([property, texture]) => {
			const source = fullResolutionSourceOf(texture);
			return source ? [{
				property,
				texture,
				source
			}] : [];
		});
		if (restorable.length === 0) return material;
		const copy = material.clone();
		for (const { property, texture, source } of restorable) setMaterialTexture(copy, property, await restoreTexture(texture, source));
		restoredMaterials.set(material, copy);
		return copy;
	};
	const originals = /* @__PURE__ */ new Map();
	try {
		for (const child of renderablesOf(model)) {
			const materials = Array.isArray(child.material) ? child.material : [child.material];
			const restored = [];
			for (const material of materials) restored.push(await restoreMaterial(material));
			originals.set(child, child.material);
			child.material = Array.isArray(child.material) ? restored : restored[0];
		}
		return await task();
	} finally {
		for (const [child, material] of originals) child.material = material;
		for (const image of restoredImages.values()) image.data.close();
	}
}
// packages/viewport3d/src/load3d/ModelAdapter.ts
var DEFAULT_MODEL_CAPABILITIES = {
	fitToViewer: true,
	requiresMaterialRebuild: false,
	gizmoTransform: true,
	lighting: true,
	exportable: true,
	materialModes: [
		"original",
		"clay",
		"normal",
		"wireframe"
	],
	fitTargetSize: 5
};
var createAdapterRef = () => ({
	current: null,
	capabilities: null
});
function isNotFoundError(error) {
	if (!(error instanceof Error)) return false;
	if ("response" in error && typeof error.response === "object" && error.response !== null && "status" in error.response && error.response.status === 404) return true;
	return /\b404\b/.test(error.message);
}
async function fetchModelData(fetchApi, path, filename, signal) {
	const response = await fetchApi("/" + path.replace(/^api\//, "") + encodeURIComponent(filename), { signal });
	if (!response.ok) throw new Error(`Failed to fetch model: ${response.status}`);
	return response.arrayBuffer();
}
// node_modules/.pnpm/@comfyorg+quad-wireframe-three@0.1.0_three@0.186.1/node_modules/@comfyorg/quad-wireframe-three/dist/gltf/ngonEncoding.js
var FB_NGON_ENCODING = "FB_ngon_encoding";
function hasNgonEncoding(object) {
	return object.userData?.gltfExtensions?.[FB_NGON_ENCODING] !== void 0;
}
function ngonEncodedFaceSizes(geometry) {
	const index = geometry.index?.array;
	const cornerCount = index ? index.length : positionAttributeOf(geometry).count;
	const triangleCount = Math.floor(cornerCount / 3);
	const sizes = [];
	let anchor = -1;
	for (let t = 0; t < triangleCount; t++) {
		const first = index ? index[t * 3] : t * 3;
		if (first === anchor) sizes[sizes.length - 1]++;
		else {
			anchor = first;
			sizes.push(3);
		}
	}
	return Uint32Array.from(sizes);
}
// node_modules/.pnpm/wwobjloader2@6.2.1_three@0.186.1/node_modules/wwobjloader2/dist/OBJLoader2Parser.js
var OBJLoader2Parser = class {
	logging;
	usedBefore = false;
	contentRef = "";
	legacyMode = false;
	materialNames = /* @__PURE__ */ new Set();
	modelName = "noname";
	materialPerSmoothingGroup = false;
	useOAsMesh = false;
	useIndices = false;
	disregardNormals = false;
	vertices = [];
	colors = [];
	normals = [];
	uvs = [];
	rawMesh;
	inputObjectCount = 1;
	outputObjectCount = 1;
	globalCounts;
	constructor() {
		this.logging = this.buildDefaultLogging();
		this.rawMesh = this.buildDefaultRawMesh();
		this.globalCounts = this.buildDefaultGlobalsCount();
	}
	buildDefaultLogging() {
		return {
			enabled: false,
			debug: false
		};
	}
	buildDefaultRawMesh() {
		return {
			objectName: "",
			groupName: "",
			activeMtlName: "",
			mtllibName: "",
			faceType: -1,
			subGroups: /* @__PURE__ */ new Map(),
			subGroupInUse: void 0,
			smoothingGroup: {
				splitMaterials: false,
				normalized: -1,
				real: -1
			},
			counts: {
				doubleIndicesCount: 0,
				faceCount: 0,
				mtlCount: 0,
				smoothingGroupCount: 0
			}
		};
	}
	buildDefaultGlobalsCount() {
		return {
			vertices: 0,
			faces: 0,
			doubleIndicesCount: 0,
			lineByte: 0,
			currentByte: 0,
			totalBytes: 0
		};
	}
	setBulkConfig(config) {
		this.materialPerSmoothingGroup = config.materialPerSmoothingGroup;
		this.useOAsMesh = config.useOAsMesh;
		this.useIndices = config.useIndices;
		this.disregardNormals = config.disregardNormals;
		this.modelName = config.modelName;
		this.materialNames = config.materialNames;
	}
	/**
	* Enable or disable logging in general (except warn and error), plus enable or disable debug logging.
	*
	* @param {boolean} enabled True or false.
	* @param {boolean} debug True or false.
	*/
	setLogging(enabled, debug) {
		this.logging.enabled = enabled === true;
		this.logging.debug = debug === true;
	}
	setMaterialNames(materialNames) {
		this.materialNames = materialNames;
	}
	isLoggingEnabled() {
		return this.logging.enabled;
	}
	isDebugLoggingEnabled() {
		return this.logging.enabled && this.logging.debug;
	}
	/**
	*
	* @returns if parser was used before
	*/
	isUsedBefore() {
		return this.usedBefore;
	}
	configure() {
		this.usedBefore = true;
		this.pushSmoothingGroup("1");
		if (this.logging.enabled) (this.materialNames.size > 0 ? "\n	materialNames:\n		- " + Array.from(this.materialNames).join("\n		- ") : "\n	materialNames: None") + this.materialPerSmoothingGroup + this.useOAsMesh + this.useIndices + this.disregardNormals;
	}
	/**
	* Parse the provided arraybuffer
	*
	* @param {Uint8Array} arrayBuffer OBJ data as Uint8Array
	*/
	execute(arrayBuffer) {
		if (this.logging.enabled);
		this.configure();
		const arrayBufferView = new Uint8Array(arrayBuffer);
		this.contentRef = arrayBufferView;
		const length = arrayBufferView.byteLength;
		this.globalCounts.totalBytes = length;
		const buffer = new Array(128);
		let bufferPointer = 0;
		let slashesCount = 0;
		let word = "";
		let currentByte = 0;
		for (let code; currentByte < length; currentByte++) {
			code = arrayBufferView[currentByte];
			switch (code) {
				case 32:
					if (word.length > 0) buffer[bufferPointer++] = word;
					word = "";
					break;
				case 47:
					if (word.length > 0) buffer[bufferPointer++] = word;
					slashesCount++;
					word = "";
					break;
				case 10:
					this.processLine(buffer, bufferPointer, slashesCount, word, currentByte);
					word = "";
					bufferPointer = 0;
					slashesCount = 0;
					break;
				case 13: break;
				default: word += String.fromCharCode(code);
			}
		}
		this.processLine(buffer, bufferPointer, slashesCount, word, currentByte);
		this.finalizeParsing();
		if (this.logging.enabled);
	}
	/**
	* Parse the provided text
	*
	* @param {string} text OBJ data as string
	*/
	executeLegacy(text) {
		if (this.logging.enabled);
		this.configure();
		this.legacyMode = true;
		this.contentRef = text;
		const length = text.length;
		this.globalCounts.totalBytes = length;
		const buffer = new Array(128);
		let bufferPointer = 0;
		let slashesCount = 0;
		let word = "";
		let currentByte = 0;
		for (let char; currentByte < length; currentByte++) {
			char = text[currentByte];
			switch (char) {
				case " ":
					if (word.length > 0) buffer[bufferPointer++] = word;
					word = "";
					break;
				case "/":
					if (word.length > 0) buffer[bufferPointer++] = word;
					slashesCount++;
					word = "";
					break;
				case "\n":
					this.processLine(buffer, bufferPointer, slashesCount, word, currentByte);
					word = "";
					bufferPointer = 0;
					slashesCount = 0;
					break;
				case "\r": break;
				default: word += char;
			}
		}
		this.processLine(buffer, bufferPointer, slashesCount, word, currentByte);
		this.finalizeParsing();
		if (this.logging.enabled);
	}
	processLine(buffer, bufferPointer, slashesCount, word, currentByte) {
		this.globalCounts.lineByte = this.globalCounts.currentByte;
		this.globalCounts.currentByte = currentByte;
		if (bufferPointer < 1) return;
		if (word.length > 0) buffer[bufferPointer++] = word;
		const reconstructString = (content, legacyMode, start, stop) => {
			let line = "";
			if (stop > start) {
				let i;
				if (legacyMode) for (i = start; i < stop; i++) line += content[i];
				else for (i = start; i < stop; i++) line += String.fromCharCode(content[i]);
				line = line.trim();
			}
			return line;
		};
		let bufferLength;
		let length;
		let i;
		const lineDesignation = buffer[0];
		switch (lineDesignation) {
			case "v":
				this.vertices.push(parseFloat(buffer[1]));
				this.vertices.push(parseFloat(buffer[2]));
				this.vertices.push(parseFloat(buffer[3]));
				if (bufferPointer > 4) {
					const color = new Color();
					color.setRGB(parseFloat(buffer[4]), parseFloat(buffer[5]), parseFloat(buffer[6])).convertSRGBToLinear();
					this.colors.push(color.r);
					this.colors.push(color.g);
					this.colors.push(color.b);
				}
				break;
			case "vt":
				this.uvs.push(parseFloat(buffer[1]));
				this.uvs.push(parseFloat(buffer[2]));
				break;
			case "vn":
				this.normals.push(parseFloat(buffer[1]));
				this.normals.push(parseFloat(buffer[2]));
				this.normals.push(parseFloat(buffer[3]));
				break;
			case "f":
				bufferLength = bufferPointer - 1;
				if (slashesCount === 0) {
					this.checkFaceType(0);
					for (i = 2, length = bufferLength; i < length; i++) {
						this.buildFace(buffer[1]);
						this.buildFace(buffer[i]);
						this.buildFace(buffer[i + 1]);
					}
				} else if (bufferLength === slashesCount * 2) {
					this.checkFaceType(1);
					for (i = 3, length = bufferLength - 2; i < length; i += 2) {
						this.buildFace(buffer[1], buffer[2]);
						this.buildFace(buffer[i], buffer[i + 1]);
						this.buildFace(buffer[i + 2], buffer[i + 3]);
					}
				} else if (bufferLength * 2 === slashesCount * 3) {
					this.checkFaceType(2);
					for (i = 4, length = bufferLength - 3; i < length; i += 3) {
						this.buildFace(buffer[1], buffer[2], buffer[3]);
						this.buildFace(buffer[i], buffer[i + 1], buffer[i + 2]);
						this.buildFace(buffer[i + 3], buffer[i + 4], buffer[i + 5]);
					}
				} else {
					this.checkFaceType(3);
					for (i = 3, length = bufferLength - 2; i < length; i += 2) {
						this.buildFace(buffer[1], void 0, buffer[2]);
						this.buildFace(buffer[i], void 0, buffer[i + 1]);
						this.buildFace(buffer[i + 2], void 0, buffer[i + 3]);
					}
				}
				break;
			case "l":
			case "p":
				bufferLength = bufferPointer - 1;
				if (bufferLength === slashesCount * 2) {
					this.checkFaceType(4);
					for (i = 1, length = bufferLength + 1; i < length; i += 2) this.buildFace(buffer[i], buffer[i + 1]);
				} else {
					this.checkFaceType(lineDesignation === "l" ? 5 : 6);
					for (i = 1, length = bufferLength + 1; i < length; i++) this.buildFace(buffer[i]);
				}
				break;
			case "s":
				this.pushSmoothingGroup(buffer[1]);
				break;
			case "g":
				this.processCompletedMesh();
				this.rawMesh.groupName = reconstructString(this.contentRef, this.legacyMode, this.globalCounts.lineByte + 2, this.globalCounts.currentByte);
				break;
			case "o":
				if (this.useOAsMesh) this.processCompletedMesh();
				this.rawMesh.objectName = reconstructString(this.contentRef, this.legacyMode, this.globalCounts.lineByte + 2, this.globalCounts.currentByte);
				break;
			case "mtllib":
				this.rawMesh.mtllibName = reconstructString(this.contentRef, this.legacyMode, this.globalCounts.lineByte + 7, this.globalCounts.currentByte);
				break;
			case "usemtl":
				const mtlName = reconstructString(this.contentRef, this.legacyMode, this.globalCounts.lineByte + 7, this.globalCounts.currentByte);
				if (mtlName !== "" && this.rawMesh.activeMtlName !== mtlName) {
					this.rawMesh.activeMtlName = mtlName;
					this.rawMesh.counts.mtlCount++;
					this.checkSubGroup();
				}
		}
	}
	pushSmoothingGroup(smoothingGroup) {
		let smoothingGroupInt = parseInt(smoothingGroup);
		if (isNaN(smoothingGroupInt)) smoothingGroupInt = smoothingGroup === "off" ? 0 : 1;
		const smoothCheck = this.rawMesh.smoothingGroup.normalized;
		this.rawMesh.smoothingGroup.normalized = this.rawMesh.smoothingGroup.splitMaterials ? smoothingGroupInt : smoothingGroupInt === 0 ? 0 : 1;
		this.rawMesh.smoothingGroup.real = smoothingGroupInt;
		if (smoothCheck !== smoothingGroupInt) {
			this.rawMesh.counts.smoothingGroupCount++;
			this.checkSubGroup();
		}
	}
	/**
	* Expanded faceTypes include all four face types, both line types and the point type
	* faceType = 0: "f vertex ..."
	* faceType = 1: "f vertex/uv ..."
	* faceType = 2: "f vertex/uv/normal ..."
	* faceType = 3: "f vertex//normal ..."
	* faceType = 4: "l vertex/uv ..." or "l vertex ..."
	* faceType = 5: "l vertex ..."
	* faceType = 6: "p vertex ..."
	*/
	checkFaceType(faceType) {
		if (this.rawMesh.faceType !== faceType) {
			this.processCompletedMesh();
			this.rawMesh.faceType = faceType;
			this.checkSubGroup();
		}
	}
	checkSubGroup() {
		const index = `${this.rawMesh.activeMtlName}|${this.rawMesh.smoothingGroup.normalized}`;
		this.rawMesh.subGroupInUse = this.rawMesh.subGroups.get(index);
		if (!this.rawMesh.subGroupInUse) {
			this.rawMesh.subGroupInUse = {
				index,
				objectName: this.rawMesh.objectName,
				groupName: this.rawMesh.groupName,
				materialName: this.rawMesh.activeMtlName,
				smoothingGroup: this.rawMesh.smoothingGroup.normalized,
				vertices: [],
				indexMappingsCount: 0,
				indexMappings: /* @__PURE__ */ new Map(),
				indices: [],
				colors: [],
				uvs: [],
				normals: []
			};
			this.rawMesh.subGroups.set(index, this.rawMesh.subGroupInUse);
		}
	}
	buildFace(faceIndexV, faceIndexU, faceIndexN) {
		const subGroupInUse = this.rawMesh.subGroupInUse;
		const updateSubGroupInUse = () => {
			const faceIndexVi = parseInt(faceIndexV);
			let indexPointerV = 3 * (faceIndexVi > 0 ? faceIndexVi - 1 : faceIndexVi + this.vertices.length / 3);
			let indexPointerC = this.colors.length > 0 ? indexPointerV : null;
			const vertices = subGroupInUse.vertices;
			vertices.push(this.vertices[indexPointerV++]);
			vertices.push(this.vertices[indexPointerV++]);
			vertices.push(this.vertices[indexPointerV]);
			if (indexPointerC !== null) {
				const colors = subGroupInUse.colors;
				colors.push(this.colors[indexPointerC++]);
				colors.push(this.colors[indexPointerC++]);
				colors.push(this.colors[indexPointerC]);
			}
			if (faceIndexU) {
				const faceIndexUi = parseInt(faceIndexU);
				let indexPointerU = 2 * (faceIndexUi > 0 ? faceIndexUi - 1 : faceIndexUi + this.uvs.length / 2);
				const uvs = subGroupInUse.uvs;
				uvs.push(this.uvs[indexPointerU++]);
				uvs.push(this.uvs[indexPointerU]);
			}
			if (faceIndexN && !this.disregardNormals) {
				const faceIndexNi = parseInt(faceIndexN);
				let indexPointerN = 3 * (faceIndexNi > 0 ? faceIndexNi - 1 : faceIndexNi + this.normals.length / 3);
				const normals = subGroupInUse.normals;
				normals.push(this.normals[indexPointerN++]);
				normals.push(this.normals[indexPointerN++]);
				normals.push(this.normals[indexPointerN]);
			}
		};
		if (this.useIndices) {
			if (this.disregardNormals) faceIndexN = void 0;
			const mappingName = faceIndexV + (faceIndexU ? "_" + faceIndexU : "_n") + (faceIndexN ? "_" + faceIndexN : "_n");
			let indicesPointer = subGroupInUse.indexMappings.get(mappingName);
			if (indicesPointer === void 0 || indicesPointer === null) {
				indicesPointer = this.rawMesh.subGroupInUse.vertices.length / 3;
				updateSubGroupInUse();
				subGroupInUse.indexMappings.set(mappingName, indicesPointer);
				subGroupInUse.indexMappingsCount++;
			} else this.rawMesh.counts.doubleIndicesCount++;
			subGroupInUse.indices.push(indicesPointer);
		} else updateSubGroupInUse();
		this.rawMesh.counts.faceCount++;
	}
	createRawMeshReport(inputObjectCount) {
		return `Input Object number: ${inputObjectCount}
	Object name: ${this.rawMesh.objectName}
	Group name: ${this.rawMesh.groupName}
	Mtllib name: ${this.rawMesh.mtllibName}
	Vertex count: ${this.vertices.length / 3}
	Normal count: ${this.normals.length / 3}
	UV count: ${this.uvs.length / 2}
	SmoothingGroup count: ${this.rawMesh.counts.smoothingGroupCount}
	Material count: ${this.rawMesh.counts.mtlCount}
	Real MeshOutputGroup count: ${this.rawMesh.subGroups.size}`;
	}
	/**
	* Clear any empty subGroup and calculate absolute vertex, normal and uv counts
	*/
	finalizeRawMesh() {
		const meshOutputGroupTemp = [];
		let meshOutputGroup;
		let absoluteVertexCount = 0;
		let absoluteIndexMappingsCount = 0;
		let absoluteIndexCount = 0;
		let absoluteColorCount = 0;
		let absoluteNormalCount = 0;
		let absoluteUvCount = 0;
		let indices;
		for (const entry of this.rawMesh.subGroups.entries()) {
			meshOutputGroup = this.rawMesh.subGroups.get(entry[0]);
			if (meshOutputGroup && meshOutputGroup.vertices.length > 0) {
				indices = meshOutputGroup.indices;
				if (indices.length > 0 && absoluteIndexMappingsCount > 0) for (let i = 0; i < indices.length; i++) indices[i] = indices[i] + absoluteIndexMappingsCount;
				meshOutputGroupTemp.push(meshOutputGroup);
				absoluteVertexCount += meshOutputGroup.vertices.length;
				absoluteIndexMappingsCount += meshOutputGroup.indexMappingsCount;
				absoluteIndexCount += meshOutputGroup.indices.length;
				absoluteColorCount += meshOutputGroup.colors.length;
				absoluteUvCount += meshOutputGroup.uvs.length;
				absoluteNormalCount += meshOutputGroup.normals.length;
			}
		}
		if (meshOutputGroupTemp.length > 0) return {
			name: this.rawMesh.groupName !== "" ? this.rawMesh.groupName : this.rawMesh.objectName,
			subGroups: meshOutputGroupTemp,
			absoluteVertexCount,
			absoluteIndexCount,
			absoluteColorCount,
			absoluteNormalCount,
			absoluteUvCount,
			faceCount: this.rawMesh.counts.faceCount,
			doubleIndicesCount: this.rawMesh.counts.doubleIndicesCount
		};
		else return;
	}
	processCompletedMesh() {
		const result = this.finalizeRawMesh();
		if (result) {
			if (this.colors.length > 0 && this.colors.length !== this.vertices.length) this._onError("Vertex Colors were detected, but vertex count and color count do not match!");
			if (this.logging.enabled && this.logging.debug) this.createRawMeshReport(this.inputObjectCount);
			this.inputObjectCount++;
			const preparedMesh = this.createPreparedMesh(result);
			this._onAssetAvailable(preparedMesh);
			const progressBytesPercent = this.globalCounts.currentByte / this.globalCounts.totalBytes;
			this._onProgress("Completed [o: " + this.rawMesh.objectName + " g:" + this.rawMesh.groupName + "] Total progress: " + (progressBytesPercent * 100).toFixed(2) + "%");
			this.resetRawMesh();
			return true;
		}
		return false;
	}
	resetRawMesh() {
		this.rawMesh.subGroups = /* @__PURE__ */ new Map();
		this.rawMesh.subGroupInUse = void 0;
		this.rawMesh.smoothingGroup.normalized = -1;
		this.rawMesh.smoothingGroup.real = -1;
		this.pushSmoothingGroup("1");
		this.rawMesh.counts.doubleIndicesCount = 0;
		this.rawMesh.counts.faceCount = 0;
		this.rawMesh.counts.mtlCount = 0;
		this.rawMesh.counts.smoothingGroupCount = 0;
	}
	/**
	* SubGroups are transformed to too intermediate format that is forwarded to the MeshReceiver.
	* It is ensured that SubGroups only contain objects with vertices (no need to check).
	*
	* @param result
	*/
	createPreparedMesh(result) {
		const meshOutputGroups = result.subGroups;
		this.globalCounts.vertices += result.absoluteVertexCount / 3;
		this.globalCounts.faces += result.faceCount;
		this.globalCounts.doubleIndicesCount += result.doubleIndicesCount;
		if (result.absoluteVertexCount <= 0) throw new Error(`Invalid vertex count: ${result.absoluteVertexCount}`);
		const vertexFA = new Float32Array(result.absoluteVertexCount);
		const indexUA = result.absoluteIndexCount > 0 ? new Uint32Array(result.absoluteIndexCount) : null;
		const colorFA = result.absoluteColorCount > 0 ? new Float32Array(result.absoluteColorCount) : null;
		const normalFA = result.absoluteNormalCount > 0 ? new Float32Array(result.absoluteNormalCount) : null;
		const uvFA = result.absoluteUvCount > 0 ? new Float32Array(result.absoluteUvCount) : null;
		let meshOutputGroup;
		let vertexFAOffset = 0;
		let indexUAOffset = 0;
		let colorFAOffset = 0;
		let normalFAOffset = 0;
		let uvFAOffset = 0;
		const geometryGroups = [];
		let materialGroupOffset = 0;
		let materialGroupLength = 0;
		const createMultiMaterial = meshOutputGroups.length > 1;
		const multiMaterial = [];
		const haveVertexColors = colorFA !== null;
		let materialIndex = 0;
		const materialMetaInfo = {
			materialCloneInstructions: [],
			materialName: "",
			multiMaterialNames: /* @__PURE__ */ new Map(),
			modelName: this.modelName,
			geometryType: this.rawMesh.faceType < 4 ? 0 : this.rawMesh.faceType === 6 ? 2 : 1
		};
		for (const oodIndex in meshOutputGroups) {
			if (!Object.prototype.hasOwnProperty.call(meshOutputGroups, oodIndex)) continue;
			meshOutputGroup = meshOutputGroups[oodIndex];
			let materialName;
			const materialNameOrg = meshOutputGroup.materialName;
			const flatShading = meshOutputGroup.smoothingGroup === 0;
			if (this.rawMesh.faceType < 4) {
				materialName = materialNameOrg;
				if (haveVertexColors) materialName += "_vertexColor";
				if (flatShading) materialName += "_flat";
			} else materialName = this.rawMesh.faceType === 6 ? "defaultPointMaterial" : "defaultLineMaterial";
			materialMetaInfo.materialName = materialName;
			const haveMaterialOrg = this.materialNames.has(materialNameOrg);
			const haveMaterial = this.materialNames.has(materialName);
			const useDefaultMaterial = !haveMaterialOrg && !haveMaterial;
			const cloneMaterial = useDefaultMaterial ? false : !haveMaterial;
			if (useDefaultMaterial) {
				materialName = haveVertexColors ? "defaultVertexColorMaterial" : "defaultMaterial";
				if (this.logging.enabled) "" + meshOutputGroup.objectName + meshOutputGroup.groupName + materialNameOrg + materialName;
				materialMetaInfo.materialName = materialName;
			}
			if (cloneMaterial) {
				const materialCloneInstruction = {
					materialNameOrg,
					materialProperties: {
						name: materialName,
						vertexColors: haveVertexColors ? 2 : 0,
						flatShading
					}
				};
				materialMetaInfo.materialCloneInstructions.push(materialCloneInstruction);
			}
			if (createMultiMaterial) {
				materialGroupLength = this.useIndices ? meshOutputGroup.indices.length : meshOutputGroup.vertices.length / 3;
				geometryGroups.push({
					materialGroupOffset,
					materialGroupLength,
					materialIndex
				});
				multiMaterial[materialIndex] = materialName;
				materialMetaInfo.multiMaterialNames.set(materialIndex, materialName);
				materialGroupOffset += materialGroupLength;
				materialIndex++;
			}
			if (vertexFA !== null) {
				vertexFA.set(meshOutputGroup.vertices, vertexFAOffset);
				vertexFAOffset += meshOutputGroup.vertices.length;
			}
			if (indexUA !== null) {
				indexUA.set(meshOutputGroup.indices, indexUAOffset);
				indexUAOffset += meshOutputGroup.indices.length;
			}
			if (colorFA !== null) {
				colorFA.set(meshOutputGroup.colors, colorFAOffset);
				colorFAOffset += meshOutputGroup.colors.length;
			}
			if (normalFA !== null) {
				normalFA.set(meshOutputGroup.normals, normalFAOffset);
				normalFAOffset += meshOutputGroup.normals.length;
			}
			if (uvFA !== null) {
				uvFA.set(meshOutputGroup.uvs, uvFAOffset);
				uvFAOffset += meshOutputGroup.uvs.length;
			}
			if (this.logging.enabled && this.logging.debug) {
				let materialIndexLine = "";
				if (materialIndex > 0) materialIndexLine = "\n		materialIndex: " + materialIndex;
				"" + this.outputObjectCount + meshOutputGroup.groupName + meshOutputGroup.index + this.rawMesh.faceType + meshOutputGroup.materialName + meshOutputGroup.smoothingGroup + materialIndexLine + meshOutputGroup.objectName + meshOutputGroup.vertices.length / 3 + meshOutputGroup.indices.length + meshOutputGroup.colors.length / 3 + meshOutputGroup.uvs.length / 2 + meshOutputGroup.normals.length / 3;
			}
		}
		this.outputObjectCount++;
		return {
			meshName: result.name,
			vertexFA,
			normalFA,
			uvFA,
			colorFA,
			indexUA,
			createMultiMaterial,
			geometryGroups,
			multiMaterial,
			materialMetaInfo,
			progress: this.globalCounts.currentByte / this.globalCounts.totalBytes
		};
	}
	finalizeParsing() {
		if (this.logging.enabled) "" + this.outputObjectCount;
		if (this.processCompletedMesh() && this.logging.enabled) "" + this.globalCounts.vertices + this.globalCounts.faces + this.globalCounts.doubleIndicesCount;
		this._onLoad();
	}
	/**
	* Announce parse progress feedback which is logged to the console.
	* @private
	*
	* @param {string} text Textual description of the event
	*/
	_onProgress(text) {
		if (this.logging.enabled && this.logging.debug) {}
	}
	/**
	* Announce error feedback which is logged as error message.
	* @private
	*
	* @param {String} errorMessage The event containing the error
	*/
	_onError(errorMessage) {
		if (this.logging.enabled && this.logging.debug) console.error(errorMessage);
	}
	/**
	* Hook for alteration or transfer to main when parser is run in worker
	*
	* @param {Mesh} _mesh
	* @param {object} _materialMetaInfo
	*/
	_onAssetAvailable(_mesh, _materialMetaInfo) {}
	_onLoad() {}
};
// node_modules/.pnpm/wtd-three-ext@3.0.0_three@0.186.1/node_modules/wtd-three-ext/dist/MaterialUtils.js
/**
* Static functions useful in the context of handling materials.
*/
var MaterialUtils = class MaterialUtils {
	/**
	* Adds the provided material to the provided map of materials if the material does not exists.
	* Use force override existing material.
	*
	* @param {Map<string, Material>} materialsObject
	* @param {string} materialName
	* @param {Material} material
	* @param {boolean} force Enforce addition of provided material
	* @param {boolean} [log] Log messages to the console
	*/
	static addMaterial(materialsObject, materialName, material, force, log) {
		let existingMaterial;
		material.name = materialName;
		if (!force) {
			existingMaterial = materialsObject.get(materialName);
			if (existingMaterial) {
				if (existingMaterial.uuid !== existingMaterial.uuid) {
					if (log) "" + existingMaterial.name + existingMaterial.uuid + material.uuid;
				}
			} else {
				materialsObject.set(materialName, material);
				if (log) "" + materialName;
			}
		} else {
			materialsObject.set(materialName, material);
			if (log) "" + materialName;
		}
	}
	/**
	* Transforms the named materials object to an object with named jsonified materials.
	*
	* @param {Map<string, Material>}
	* @returns {Map<string, unknown>} Map of Materials in JSON representation
	*/
	static getMaterialsJSON(materialsObject) {
		const materialsJSON = /* @__PURE__ */ new Map();
		for (const entry of materialsObject.entries()) if (typeof entry[1].toJSON === "function") materialsJSON.set(entry[0], entry[1].toJSON());
		return materialsJSON;
	}
	/**
	* Clones a material according the provided instructions.
	*
	* @param {Map<string, Material>} materials
	* @param {MaterialCloneInstructionsType} materialCloneInstruction
	* @param {boolean} [log]
	*/
	static cloneMaterial(materials, materialCloneInstruction, log) {
		if (materialCloneInstruction) {
			let materialNameOrg = materialCloneInstruction.materialNameOrg;
			materialNameOrg = materialNameOrg !== void 0 && materialNameOrg !== null ? materialNameOrg : "";
			const materialOrg = materials.get(materialNameOrg);
			if (materialOrg) {
				const material = materialOrg.clone();
				Object.assign(material, materialCloneInstruction.materialProperties);
				MaterialUtils.addMaterial(materials, materialCloneInstruction.materialProperties.name, material, true, log);
				return material;
			} else if (log) "" + materialNameOrg;
		}
	}
};
// node_modules/.pnpm/wtd-three-ext@3.0.0_three@0.186.1/node_modules/wtd-three-ext/dist/MaterialStore.js
/**
* Helper class around an object storing materials by name.
* Optionally, create and store default materials.
*/
var MaterialStore = class {
	materials;
	/**
	* Creates a new {@link MaterialStore}.
	* @param {boolean} createDefaultMaterials
	*/
	constructor(createDefaultMaterials) {
		this.materials = /* @__PURE__ */ new Map();
		if (createDefaultMaterials) {
			const defaultMaterial = new MeshStandardMaterial({ color: 14479871 });
			defaultMaterial.name = "defaultMaterial";
			const defaultVertexColorMaterial = new MeshStandardMaterial({ color: 14479871 });
			defaultVertexColorMaterial.name = "defaultVertexColorMaterial";
			defaultVertexColorMaterial.vertexColors = true;
			const defaultLineMaterial = new LineBasicMaterial();
			defaultLineMaterial.name = "defaultLineMaterial";
			const defaultPointMaterial = new PointsMaterial({ size: .1 });
			defaultPointMaterial.name = "defaultPointMaterial";
			this.materials.set(defaultMaterial.name, defaultMaterial);
			this.materials.set(defaultVertexColorMaterial.name, defaultVertexColorMaterial);
			this.materials.set(defaultLineMaterial.name, defaultLineMaterial);
			this.materials.set(defaultPointMaterial.name, defaultPointMaterial);
		}
	}
	/**
	* Set materials loaded by any supplier of an Array of {@link Material}.
	*
	* @param {Map<string, Material>} newMaterials Object with named {@link Material}
	* @param {boolean} forceOverrideExisting boolean Override existing material
	*/
	addMaterials(newMaterials, forceOverrideExisting) {
		if (newMaterials && newMaterials !== null && newMaterials.size > 0) for (const entry of newMaterials.entries()) MaterialUtils.addMaterial(this.materials, entry[0], entry[1], forceOverrideExisting === true);
	}
	addMaterialsFromObject(newMaterials, forceOverrideExisting) {
		if (newMaterials && newMaterials !== null && Object.keys(newMaterials).length > 0) for (const [k, v] of Object.entries(newMaterials)) MaterialUtils.addMaterial(this.materials, k, v, forceOverrideExisting === true);
	}
	getMaterials() {
		return this.materials;
	}
	getMaterial(materialName) {
		return this.materials.get(materialName);
	}
	clearMaterials() {
		this.materials.clear();
	}
};
// node_modules/.pnpm/wtd-core@3.0.0/node_modules/wtd-core/dist/WorkerTaskWorker.js
var WorkerTaskCommandRequest;
(function(WorkerTaskCommandRequest) {
	WorkerTaskCommandRequest["INIT"] = "init";
	WorkerTaskCommandRequest["INIT_CHANNEL"] = "initChannel";
	WorkerTaskCommandRequest["INTERMEDIATE"] = "intermediate";
	WorkerTaskCommandRequest["EXECUTE"] = "execute";
	WorkerTaskCommandRequest["INTERCOM_INIT"] = "interComInit";
	WorkerTaskCommandRequest["INTERCOM_INTERMEDIATE"] = "interComIntermediate";
	WorkerTaskCommandRequest["INTERCOM_EXECUTE"] = "interComExecute";
})(WorkerTaskCommandRequest || (WorkerTaskCommandRequest = {}));
var WorkerTaskCommandResponse;
(function(WorkerTaskCommandResponse) {
	WorkerTaskCommandResponse["INIT_COMPLETE"] = "initComplete";
	WorkerTaskCommandResponse["INIT_CHANNEL_COMPLETE"] = "initChannelComplete";
	WorkerTaskCommandResponse["INTERMEDIATE_CONFIRM"] = "intermediateConfirm";
	WorkerTaskCommandResponse["EXECUTE_COMPLETE"] = "executeComplete";
	WorkerTaskCommandResponse["INTERCOM_INIT_COMPLETE"] = "interComInitComplete";
	WorkerTaskCommandResponse["INTERCOM_INTERMEDIATE_CONFIRM"] = "interComIntermediateConfirm";
	WorkerTaskCommandResponse["INTERCOM_EXECUTE_COMPLETE"] = "interComExecuteComplete";
})(WorkerTaskCommandResponse || (WorkerTaskCommandResponse = {}));
// node_modules/.pnpm/wtd-core@3.0.0/node_modules/wtd-core/dist/offscreen/OffscreenWorker.js
var OffscreenWorkerCommandRequest;
(function(OffscreenWorkerCommandRequest) {
	OffscreenWorkerCommandRequest["INIT_OFFSCREEN_CANVAS"] = "initOffscreenCanvas";
	OffscreenWorkerCommandRequest["PROXY_START"] = "proxyStart";
	OffscreenWorkerCommandRequest["PROXY_EVENT"] = "proxyEvent";
	OffscreenWorkerCommandRequest["RESIZE"] = "resize";
})(OffscreenWorkerCommandRequest || (OffscreenWorkerCommandRequest = {}));
var OffscreenWorkerCommandResponse;
(function(OffscreenWorkerCommandResponse) {
	OffscreenWorkerCommandResponse["INIT_OFFSCREEN_CANVAS_COMPLETE"] = "initOffscreenCanvasComplete";
	OffscreenWorkerCommandResponse["PROXY_START_COMPLETE"] = "proxyStartComplete";
	OffscreenWorkerCommandResponse["PROXY_EVENT_COMPLETE"] = "proxyEventComplete";
	OffscreenWorkerCommandResponse["RESIZE_COMPLETE"] = "resizeComplete";
})(OffscreenWorkerCommandResponse || (OffscreenWorkerCommandResponse = {}));
// node_modules/.pnpm/wtd-core@3.0.0/node_modules/wtd-core/dist/Payload.js
var PayloadRegister = class {
	static handler = /* @__PURE__ */ new Map();
};
// node_modules/.pnpm/wtd-core@3.0.0/node_modules/wtd-core/dist/WorkerTaskMessage.js
var WorkerTaskMessage = class WorkerTaskMessage {
	cmd = "unknown";
	uuid = "unknown";
	name = "unnamed";
	workerId = 0;
	progress = 0;
	payloads = [];
	constructor(config) {
		this.cmd = config?.cmd ?? this.cmd;
		this.name = config?.name ?? this.name;
		this.workerId = config?.workerId ?? this.workerId;
		this.progress = config?.progress ?? this.progress;
	}
	addPayload(payloads) {
		if (!payloads) return;
		if (Array.isArray(payloads)) this.payloads = this.payloads.concat(payloads);
		else this.payloads.push(payloads);
	}
	static createNew(message) {
		return new WorkerTaskMessage(message);
	}
	static createEmpty() {
		return WorkerTaskMessage.createNew({});
	}
	static createFromExisting(message, options) {
		const wtm = WorkerTaskMessage.createNew(message);
		wtm.uuid = message.uuid;
		if (options?.overrideCmd) wtm.cmd = options.overrideCmd;
		if (options?.overrideUuid) wtm.uuid = options.overrideUuid;
		return wtm;
	}
	static pack(payloads, cloneBuffers) {
		const transferables = [];
		if (payloads) for (const payload of payloads) PayloadRegister.handler.get(payload.$type)?.pack(payload, transferables, cloneBuffers === true);
		return transferables;
	}
	static unpack(rawMessage, cloneBuffers) {
		const instance = WorkerTaskMessage.createFromExisting(rawMessage, { overrideUuid: rawMessage.uuid });
		if (rawMessage.payloads) for (const payload of rawMessage.payloads) {
			const handler = PayloadRegister.handler.get(payload.$type);
			instance.addPayload(handler?.unpack(payload, cloneBuffers === true));
		}
		return instance;
	}
	static fromPayload(payloads, cmd) {
		const wtm = WorkerTaskMessage.createNew({ cmd });
		wtm.addPayload(payloads);
		return wtm;
	}
};
// node_modules/.pnpm/wtd-core@3.0.0/node_modules/wtd-core/dist/WorkerTask.js
var WorkerTask = class {
	taskName;
	workerId;
	workerConfig;
	verbose = false;
	worker;
	executing = false;
	executionCounter = 0;
	awaitAnswers = /* @__PURE__ */ new Map();
	constructor(config) {
		this.taskName = config.taskName;
		this.workerId = config.workerId;
		this.workerConfig = config.workerConfig;
		this.verbose = config.verbose === true;
	}
	isWorkerExecuting() {
		return this.executing;
	}
	markExecuting(executing) {
		this.executing = executing;
	}
	getWorker() {
		return this.worker;
	}
	connectWorker() {
		if (this.worker) throw new Error("Worker already created. Aborting...");
		if (this.workerConfig.$type === "WorkerConfigDirect") this.worker = this.workerConfig.worker;
		else if (this.workerConfig.$type === "WorkerConfigParams") {
			if (this.workerConfig.url) {
				if (this.workerConfig.blob) this.worker = new Worker(this.workerConfig.url);
				else this.worker = new Worker(this.workerConfig.url.href, { type: this.workerConfig.workerType });
			}
		}
		if (!this.worker) throw new Error("No valid worker configuration was supplied. Aborting...");
		this.worker.onmessage = (async (answer) => {
			const wtm = answer.data;
			if (wtm.cmd) this.awaitAnswers.get(wtm.uuid ?? "unknown")?.forEach((handler) => {
				if (handler.name === wtm.cmd) {
					if (handler.log === true) `${wtm.cmd}${wtm.name ?? "unknown"}${wtm.uuid}`;
					for (const resolve of handler.resolve) resolve(wtm);
					if (handler.endExecution === true) this.markExecuting(false);
					if (handler.remove === true) this.awaitAnswers.delete(wtm.uuid);
				}
			});
			else console.error(`Received: unknown message: ${wtm}`);
		});
		this.worker.onerror = (async (answer) => {
			`${answer.error}`;
			Promise.reject(answer);
			this.markExecuting(false);
		});
	}
	async initWorker(def) {
		return new Promise((resolve, reject) => {
			if (!this.worker) {
				reject(/* @__PURE__ */ new Error("No worker is available. Aborting..."));
				this.markExecuting(false);
			} else {
				if (this.verbose) `${this.taskName}`;
				const message = def.message;
				message.cmd = WorkerTaskCommandRequest.INIT;
				const transferablesToWorker = this.handleTransferables(def);
				this.updateAwaitHandlers(message, [{
					name: WorkerTaskCommandResponse.INIT_COMPLETE,
					resolve: [resolve],
					reject,
					remove: true,
					log: this.verbose
				}]);
				this.worker?.postMessage(message, transferablesToWorker);
			}
		});
	}
	async executeWorker(def) {
		return new Promise((resolve, reject) => {
			if (!this.worker) {
				reject(/* @__PURE__ */ new Error("No worker is available. Aborting..."));
				this.markExecuting(false);
			} else {
				this.markExecuting(true);
				const message = def.message;
				message.cmd = WorkerTaskCommandRequest.EXECUTE;
				const transferablesToWorker = this.handleTransferables(def);
				const awaitHandlers = [];
				const resolveFuncs = [];
				if (def.onComplete) resolveFuncs.push(def.onComplete);
				resolveFuncs.push(resolve);
				awaitHandlers.push({
					name: WorkerTaskCommandResponse.EXECUTE_COMPLETE,
					resolve: resolveFuncs,
					reject,
					remove: true,
					endExecution: true,
					log: this.verbose
				});
				if (typeof def.onIntermediateConfirm === "function") awaitHandlers.push({
					name: WorkerTaskCommandResponse.INTERMEDIATE_CONFIRM,
					resolve: [def.onIntermediateConfirm],
					reject,
					remove: false,
					log: this.verbose
				});
				this.updateAwaitHandlers(message, awaitHandlers);
				this.worker.postMessage(message, transferablesToWorker);
			}
		});
	}
	/**
	* This is only possible if the worker is available.
	*/
	sentMessage(def) {
		return new Promise((resolve, reject) => {
			if (this.checkWorker(reject)) {
				const message = def.message;
				if (message.cmd === "unknown" || message.cmd.length === 0) throw new Error("No command provided. Aborting...");
				const transferablesToWorker = this.handleTransferables(def);
				if (def.awaitAnswer === true) {
					if (!def.answer) {
						reject(/* @__PURE__ */ new Error("No answer name provided. Aborting..."));
						return;
					}
					this.updateAwaitHandlers(message, [{
						name: def.answer,
						resolve: [resolve],
						reject,
						remove: true,
						log: this.verbose
					}]);
				}
				this.worker?.postMessage(message, transferablesToWorker);
				if (!def.awaitAnswer) resolve(WorkerTaskMessage.createEmpty());
			}
		});
	}
	updateAwaitHandlers(wtm, awaitHandlers) {
		wtm.workerId = this.workerId;
		wtm.uuid = this.buildUuid();
		this.awaitAnswers.set(wtm.uuid, awaitHandlers);
	}
	buildUuid() {
		return `${this.workerId}_${this.executionCounter++}_${Math.floor(Math.random() * 1e8)}`;
	}
	handleTransferables(def) {
		let transferablesToWorker = [];
		if (def.transferables) {
			if (def.copyTransferables === true) for (const transferable of def.transferables) transferablesToWorker.push(transferable.slice(0));
			else transferablesToWorker = def.transferables;
		}
		return transferablesToWorker;
	}
	checkWorker(reject) {
		if (!this.worker) {
			reject(/* @__PURE__ */ new Error("No worker is available. Aborting..."));
			this.markExecuting(false);
			return false;
		}
		return true;
	}
	dispose() {
		this.worker?.terminate();
	}
	printAwaitAnswers() {
		`${this.taskName}`;
		this.awaitAnswers;
	}
};
// node_modules/.pnpm/wtd-core@3.0.0/node_modules/wtd-core/dist/utilities.js
var fillTransferables = (buffers, transferables, cloneBuffers) => {
	for (const buffer of buffers) {
		const potentialClone = cloneBuffers ? buffer.slice(0) : buffer;
		const outputBuffer = potentialClone.buffer;
		if (outputBuffer) transferables.push(outputBuffer);
		else transferables.push(potentialClone);
	}
};
// node_modules/.pnpm/wtd-core@3.0.0/node_modules/wtd-core/dist/DataPayload.js
var DataPayload = class {
	$type = "DataPayload";
	message = {
		buffers: /* @__PURE__ */ new Map(),
		params: {}
	};
	progress = 0;
};
var DataPayloadHandler = class {
	pack(payload, transferables, cloneBuffers) {
		const dp = payload;
		if (dp.message.buffers) fillTransferables(dp.message.buffers?.values(), transferables, cloneBuffers);
		return transferables;
	}
	unpack(transportObject, cloneBuffers) {
		const dp = transportObject;
		const dtp = Object.assign(new DataPayload(), transportObject);
		if (dp.message.buffers) {
			for (const [name, buffer] of dp.message.buffers.entries()) if (dtp.message.buffers) dtp.message.buffers.set(name, cloneBuffers ? buffer.slice(0) : buffer);
		}
		return dtp;
	}
};
PayloadRegister.handler.set("DataPayload", new DataPayloadHandler());
// node_modules/.pnpm/wtd-three-ext@3.0.0_three@0.186.1/node_modules/wtd-three-ext/dist/MaterialsPayload.js
var MaterialsPayload = class {
	$type = "MaterialsPayload";
	message = {
		buffers: /* @__PURE__ */ new Map(),
		params: {},
		materials: /* @__PURE__ */ new Map(),
		materialsJson: /* @__PURE__ */ new Map(),
		multiMaterialNames: /* @__PURE__ */ new Map(),
		cloneInstructions: []
	};
	/**
	* Set an object containing named materials.
	* @param {Map<string, Material>} materials
	*/
	setMaterials(materials) {
		for (const [k, v] of materials.entries()) this.message.materials.set(k, v);
	}
	/**
	* Removes all textures and null values from all materials
	*/
	cleanMaterials() {
		const clonedMaterials = /* @__PURE__ */ new Map();
		for (const material of this.message.materials.values()) if (typeof material.clone === "function") {
			const clonedMaterial = material.clone();
			clonedMaterials.set(clonedMaterial.name, this.cleanMaterial(clonedMaterial));
		}
		this.message.materials = clonedMaterials;
	}
	cleanMaterial(material) {
		const objToAlter = material;
		for (const [k, v] of Object.entries(objToAlter)) if ((v instanceof Texture || v === null) && Object.prototype.hasOwnProperty.call(material, k)) objToAlter[k] = void 0;
		return material;
	}
	/**
	* Tell whether a multi-material was defined
	* @return {boolean}
	*/
	hasMultiMaterial() {
		return this.message.multiMaterialNames.size > 0;
	}
	/**
	* Returns a single material if it is defined or null.
	* @return {Material|null}
	*/
	getSingleMaterial() {
		return this.message.materials.size > 0 ? this.message.materials.values().next().value : void 0;
	}
	/**
	* Adds contained material or multi-material the provided materials object or it clones and adds new materials according clone instructions.
	*
	* @param {Map<string, Material>} materials
	* @param {boolean} log
	*
	* @return {Material|Material[]|undefined}
	*/
	processMaterialTransport(materials, log) {
		for (const cloneInstruction of this.message.cloneInstructions) MaterialUtils.cloneMaterial(materials, cloneInstruction, log);
		if (this.hasMultiMaterial()) {
			const outputMaterials = [];
			for (const [k, v] of this.message.multiMaterialNames.entries()) {
				const mat = materials.get(v);
				if (mat) outputMaterials[k] = mat;
			}
			return outputMaterials;
		} else {
			const singleMaterial = this.getSingleMaterial();
			if (singleMaterial) {
				const outputMaterial = materials.get(singleMaterial.name);
				return outputMaterial ? outputMaterial : singleMaterial;
			}
		}
	}
};
var MaterialsPayloadHandler = class {
	pack(payload, transferables, cloneBuffers) {
		const mp = payload;
		if (mp.message.buffers) fillTransferables(mp.message.buffers.values(), transferables, cloneBuffers);
		mp.message.materialsJson = MaterialUtils.getMaterialsJSON(mp.message.materials);
		return transferables;
	}
	unpack(transportObject, cloneBuffers) {
		const mp = transportObject;
		const materialsPayload = Object.assign(new MaterialsPayload(), transportObject);
		new DataPayloadHandler().unpack(mp, cloneBuffers);
		for (const [k, v] of mp.message.multiMaterialNames.entries()) materialsPayload.message.multiMaterialNames.set(k, v);
		const materialLoader = new MaterialLoader();
		for (const [k, v] of mp.message.materialsJson.entries()) materialsPayload.message.materials.set(k, materialLoader.parse(v));
		return materialsPayload;
	}
};
PayloadRegister.handler.set("MaterialsPayload", new MaterialsPayloadHandler());
// node_modules/.pnpm/wtd-three-ext@3.0.0_three@0.186.1/node_modules/wtd-three-ext/dist/MeshPayload.js
var GeometryType;
(function(GeometryType) {
	GeometryType[GeometryType["MESH"] = 0] = "MESH";
	GeometryType[GeometryType["LINE"] = 1] = "LINE";
	GeometryType[GeometryType["POINT"] = 2] = "POINT";
})(GeometryType || (GeometryType = {}));
var MeshPayload = class {
	$type = "MeshPayload";
	message = {
		params: {},
		buffers: /* @__PURE__ */ new Map(),
		geometryType: GeometryType.MESH,
		bufferGeometry: new BufferGeometry(),
		meshName: ""
	};
	/**
	* Set the {@link BufferGeometry} and geometry type that can be used when a mesh is created.
	*
	* @param {BufferGeometry} bufferGeometry
	* @param {number} geometryType [0=Mesh|1=LineSegments|2=Points]
	*/
	setBufferGeometry(bufferGeometry, geometryType) {
		this.message.bufferGeometry = bufferGeometry;
		this.message.geometryType = geometryType;
	}
	/**
	* Sets the mesh and the geometry type [0=Mesh|1=LineSegments|2=Points]
	* @param {Mesh} mesh
	* @param {number} geometryType
	*/
	setMesh(mesh, geometryType) {
		this.message.meshName = mesh.name;
		this.setBufferGeometry(mesh.geometry, geometryType);
	}
};
var MeshPayloadHandler = class {
	pack(payload, transferables, cloneBuffers) {
		const mp = payload;
		if (mp.message.buffers) {
			packGeometryBuffers(cloneBuffers, mp.message.bufferGeometry, mp.message.buffers);
			fillTransferables(mp.message.buffers.values(), transferables, cloneBuffers);
		}
		return transferables;
	}
	unpack(transportObject, cloneBuffers) {
		const mp = transportObject;
		const meshPayload = Object.assign(new MeshPayload(), mp);
		if (meshPayload.message.bufferGeometry) meshPayload.message.bufferGeometry = reconstructBuffer(cloneBuffers, meshPayload.message.bufferGeometry);
		return meshPayload;
	}
};
var packGeometryBuffers = (cloneBuffers, bufferGeometry, buffers) => {
	if (!(bufferGeometry instanceof BufferGeometry)) return;
	const vertexBA = bufferGeometry.getAttribute("position");
	const normalBA = bufferGeometry.getAttribute("normal");
	const uvBA = bufferGeometry.getAttribute("uv");
	const colorBA = bufferGeometry.getAttribute("color");
	const skinIndexBA = bufferGeometry.getAttribute("skinIndex");
	const skinWeightBA = bufferGeometry.getAttribute("skinWeight");
	const indexBA = bufferGeometry.getIndex();
	addAttributeToBuffers("position", vertexBA, cloneBuffers, buffers);
	addAttributeToBuffers("normal", normalBA, cloneBuffers, buffers);
	addAttributeToBuffers("uv", uvBA, cloneBuffers, buffers);
	addAttributeToBuffers("color", colorBA, cloneBuffers, buffers);
	addAttributeToBuffers("skinIndex", skinIndexBA, cloneBuffers, buffers);
	addAttributeToBuffers("skinWeight", skinWeightBA, cloneBuffers, buffers);
	addAttributeToBuffers("index", indexBA, cloneBuffers, buffers);
};
var addAttributeToBuffers = (name, input, cloneBuffer, buffers) => {
	if (input && input !== null) {
		const typedArray = input.array;
		buffers.set(name, cloneBuffer ? typedArray.slice(0) : typedArray);
	}
};
var reconstructBuffer = (cloneBuffers, transferredGeometry) => {
	const bufferGeometry = new BufferGeometry();
	if (!transferredGeometry) return bufferGeometry;
	else if (transferredGeometry instanceof BufferGeometry) return transferredGeometry;
	if (transferredGeometry.attributes) {
		const attr = transferredGeometry.attributes;
		assignAttributeFromTransfered(bufferGeometry, attr.position, "position", cloneBuffers);
		assignAttributeFromTransfered(bufferGeometry, attr.normal, "normal", cloneBuffers);
		assignAttributeFromTransfered(bufferGeometry, attr.uv, "uv", cloneBuffers);
		assignAttributeFromTransfered(bufferGeometry, attr.color, "color", cloneBuffers);
		assignAttributeFromTransfered(bufferGeometry, attr.skinIndex, "skinIndex", cloneBuffers);
		assignAttributeFromTransfered(bufferGeometry, attr.skinWeight, "skinWeight", cloneBuffers);
	}
	if (transferredGeometry.index !== null) {
		const indexAttr = transferredGeometry.index;
		if (indexAttr) {
			const indexBuffer = cloneBuffers ? indexAttr.array.slice(0) : indexAttr.array;
			bufferGeometry.setIndex(new BufferAttribute(indexBuffer, indexAttr.itemSize, indexAttr.normalized));
		}
	}
	const boundingBox = transferredGeometry.boundingBox;
	if (boundingBox !== null) bufferGeometry.boundingBox = Object.assign(new Box3(), boundingBox);
	const boundingSphere = transferredGeometry.boundingSphere;
	if (boundingSphere !== null) bufferGeometry.boundingSphere = Object.assign(new Sphere(), boundingSphere);
	bufferGeometry.uuid = transferredGeometry.uuid;
	bufferGeometry.name = transferredGeometry.name;
	bufferGeometry.groups = transferredGeometry.groups;
	bufferGeometry.drawRange = transferredGeometry.drawRange;
	bufferGeometry.userData = transferredGeometry.userData;
	return bufferGeometry;
};
var assignAttributeFromTransfered = (bufferGeometry, input, attrName, cloneBuffer) => {
	if (input) {
		const arrayLike = cloneBuffer ? input.array.slice(0) : input.array;
		bufferGeometry.setAttribute(attrName, new BufferAttribute(arrayLike, input.itemSize, input.normalized));
	}
};
PayloadRegister.handler.set("MeshPayload", new MeshPayloadHandler());
// node_modules/.pnpm/wwobjloader2@6.2.1_three@0.186.1/node_modules/wwobjloader2/dist/OBJLoader2.js
/**
* Creates a new OBJLoader2. Use it to load OBJ data from files or to parse OBJ data from arraybuffer or text.
*
* @param {LoadingManager} [manager] The loadingManager for the loader to use. Default is {@link LoadingManager}
* @constructor
*/
var OBJLoader2 = class OBJLoader2 extends Loader {
	static OBJLOADER2_VERSION = "6.0.0";
	parser = new OBJLoader2Parser();
	baseObject3d = new Object3D();
	materialStore = new MaterialStore(true);
	materialPerSmoothingGroup = false;
	useOAsMesh = false;
	useIndices = false;
	disregardNormals = false;
	modelName = "noname";
	callbacks;
	/**
	*
	* @param {LoadingManager} [manager]
	*/
	constructor(manager) {
		super(manager);
		this.callbacks = {
			onLoad: void 0,
			onError: void 0,
			onProgress: void 0,
			onMeshAlter: void 0
		};
	}
	/**
	* Enable or disable logging in general (except warn and error), plus enable or disable debug logging.
	*
	* @param {boolean} enabled True or false.
	* @param {boolean} debug True or false.
	*
	* @return {OBJLoader2}
	*/
	setLogging(enabled, debug) {
		this.parser.setLogging(enabled, debug);
		return this;
	}
	/**
	* Tells whether a material shall be created per smoothing group.
	*
	* @param {boolean} materialPerSmoothingGroup=false
	* @return {OBJLoader2}
	*/
	setMaterialPerSmoothingGroup(materialPerSmoothingGroup) {
		this.materialPerSmoothingGroup = materialPerSmoothingGroup === true;
		return this;
	}
	/**
	* Usually 'o' is meta-information and does not result in creation of new meshes, but mesh creation on occurrence of "o" can be enforced.
	*
	* @param {boolean} useOAsMesh=false
	* @return {OBJLoader2}
	*/
	setUseOAsMesh(useOAsMesh) {
		this.useOAsMesh = useOAsMesh === true;
		return this;
	}
	/**
	* Instructs loaders to create indexed {@link BufferGeometry}.
	*
	* @param {boolean} useIndices=false
	* @return {OBJLoader2}
	*/
	setUseIndices(useIndices) {
		this.useIndices = useIndices === true;
		return this;
	}
	/**
	* Tells whether normals should be completely disregarded and regenerated.
	*
	* @param {boolean} disregardNormals=false
	* @return {OBJLoader2}
	*/
	setDisregardNormals(disregardNormals) {
		this.disregardNormals = disregardNormals === true;
		return this;
	}
	/**
	* Set the name of the model.
	*
	* @param {string} modelName
	* @return {OBJLoader2}
	*/
	setModelName(modelName) {
		if (modelName.length > 0) this.modelName = modelName;
		return this;
	}
	/**
	* Returns the name of the models
	* @return {String}
	*/
	getModelName() {
		return this.modelName;
	}
	/**
	* Set the node where the loaded objects will be attached directly.
	*
	* @param {Object3D} baseObject3d Object already attached to scenegraph where new meshes will be attached to
	* @return {OBJLoader2}
	*/
	setBaseObject3d(baseObject3d) {
		this.baseObject3d = baseObject3d;
		return this;
	}
	/**
	* Clears materials object and sets the new ones.
	*
	* @param {Object} materials Object with named materials
	* @return {OBJLoader2}
	*/
	setMaterials(materials) {
		this.materialStore.addMaterialsFromObject(materials, false);
		return this;
	}
	/**
	* Register a function that is called when parsing was completed.
	*
	* @param {CallbackOnLoadType} onLoad
	* @return {OBJLoader2}
	*/
	setCallbackOnLoad(onLoad) {
		this.callbacks.onLoad = onLoad;
		return this;
	}
	/**
	* Register a function that is used to report overall processing progress.
	*
	* @param {CallbackOnProgressMessageType} onProgress
	* @return {OBJLoader2}
	*/
	setCallbackOnProgress(onProgress) {
		this.callbacks.onProgress = onProgress;
		return this;
	}
	/**
	* Register an error handler function that is called if errors occur. It can decide to just log or to throw an exception.
	*
	* @param {CallbackOnErrorMessageType} onError
	* @return {OBJLoader2}
	*/
	setCallbackOnError(onError) {
		this.callbacks.onError = onError;
		return this;
	}
	/**
	* Register a function that is called once a single mesh is available and it could be altered by the supplied function.
	*
	* @param {CallbackOnMeshAlterType} onMeshAlter
	* @return {OBJLoader2}
	*/
	setCallbackOnMeshAlter(onMeshAlter) {
		this.callbacks.onMeshAlter = onMeshAlter;
		return this;
	}
	/**
	* Use this convenient method to load a file at the given URL. By default the fileLoader uses an ArrayBuffer.
	*
	* @param {string}  url A string containing the path/URL of the file to be loaded.
	* @param {FileLoaderOnLoadType} [onLoad] A function to be called after loading is successfully completed. The function receives loaded Object3D as an argument.
	* @param {FileLoaderOnProgressType} [onProgress] A function to be called while the loading is in progress. The argument will be the XMLHttpRequest instance, which contains total and Integer bytes.
	* @param {FileLoaderOnErrorType} [onError] A function to be called if an error occurs during loading. The function receives the error as an argument.
	* @param {OnMeshAlterType} [onMeshAlter] Called after every single mesh is made available by the parser
	*/
	load(url, onLoad, onProgress, onError, onMeshAlter) {
		if (!(onLoad instanceof Function)) {
			const badOnLoadError = /* @__PURE__ */ new Error("onLoad is not a function! Aborting...");
			this._onError(badOnLoadError);
			throw badOnLoadError;
		} else this.setCallbackOnLoad(onLoad);
		if (!onError || !(onError instanceof Function)) onError = (errorEvent) => {
			if (Object.hasOwn(errorEvent, "currentTarget")) {
				const errorMessage = "Error occurred while downloading!\nurl: " + errorEvent.currentTarget;
				this._onError(new Error(errorMessage));
			}
		};
		if (url === void 0) onError(new ErrorEvent("An invalid url was provided. Unable to continue!"));
		let urlFull = "";
		try {
			urlFull = new URL(url).href;
		} catch (error) {
			urlFull = new URL(url, window.location.href).href;
		}
		let filename = urlFull;
		const urlParts = urlFull.split("/");
		if (urlParts.length > 2) {
			filename = urlParts[urlParts.length - 1];
			const urlPartsPath = urlParts.slice(0, urlParts.length - 1).join("/") + "/";
			if (urlPartsPath !== void 0) this.path = urlPartsPath;
		}
		if (!onProgress || !(onProgress instanceof Function)) {
			let numericalValueRef = 0;
			let numericalValue = 0;
			onProgress = (event) => {
				if (!event.lengthComputable) return;
				numericalValue = event.loaded / event.total;
				if (numericalValue > numericalValueRef) {
					numericalValueRef = numericalValue;
					const output = `Download of "${url}": ${(numericalValue * 100).toFixed(2)}%`;
					this._onProgress(output);
				}
			};
		}
		if (onMeshAlter) this.setCallbackOnMeshAlter(onMeshAlter);
		const fileLoaderOnLoad = (content) => {
			this.parse(content);
		};
		const fileLoader = new FileLoader(this.manager);
		fileLoader.setPath(this.path || this.resourcePath);
		fileLoader.setResponseType("arraybuffer");
		fileLoader.load(filename, fileLoaderOnLoad, onProgress, onError);
	}
	/**
	* Overrides the implementation of THREE.Loader, so it supports onMeshAlter.
	*
	* @param {string}  url A string containing the path/URL of the file to be loaded.
	* @param {FileLoaderOnProgressType} [onProgress] A function to be called while the loading is in progress. The argument will be the XMLHttpRequest instance, which contains total and Integer bytes.
	* @param {CallbackOnMeshAlterType} [onMeshAlter] Called after every single mesh is made available by the parser url
	* @returns Promise
	*/
	loadAsync(url, onProgress, onMeshAlter) {
		return new Promise((resolve, reject) => {
			this.load(url, resolve, onProgress, reject, onMeshAlter);
		});
	}
	/**
	* Parses OBJ data synchronously from arraybuffer or string and returns the {@link Object3D}.
	*
	* @param {ArrayBuffer|string} content OBJ data as Uint8Array or String
	* @return {Object3D}
	*/
	parse(objToParse) {
		if (this.parser.isLoggingEnabled()) {
			"" + OBJLoader2.OBJLOADER2_VERSION;
			"" + this.modelName;
		}
		if (objToParse instanceof ArrayBuffer) {
			if (this.parser.isLoggingEnabled()) {}
			this.configure();
			this.parser.execute(objToParse);
		} else if (typeof objToParse === "string") {
			if (this.parser.isLoggingEnabled()) {}
			this.configure();
			this.parser.executeLegacy(objToParse);
		} else this._onError(/* @__PURE__ */ new Error("Provided objToParse was neither of type String nor Uint8Array! Aborting..."));
		if (this.parser.isLoggingEnabled()) "" + this.modelName;
		return this.baseObject3d;
	}
	configure() {
		this.parser.setBulkConfig({
			materialPerSmoothingGroup: this.materialPerSmoothingGroup,
			useOAsMesh: this.useOAsMesh,
			useIndices: this.useIndices,
			disregardNormals: this.disregardNormals,
			modelName: this.modelName,
			materialNames: new Set(Array.from(this.materialStore.getMaterials().keys()))
		});
		this.parser._onAssetAvailable = (preparedMesh) => {
			const mesh = OBJLoader2.buildThreeMesh(preparedMesh, this.materialStore.getMaterials(), this.parser.isDebugLoggingEnabled());
			if (mesh) {
				this._onMeshAlter(mesh, preparedMesh.materialMetaInfo);
				this.baseObject3d.add(mesh);
			}
		};
		this.parser._onLoad = () => {
			this._onLoad();
		};
		this.printCallbackConfig();
	}
	printCallbackConfig() {
		if (this.parser.isLoggingEnabled()) {
			let printedConfig = "OBJLoader2 callback configuration:";
			if (this.callbacks.onProgress !== null) printedConfig += `\n\tcallbacks.onProgress: ${this.callbacks.onProgress?.name ?? void 0}`;
			if (this.callbacks.onError !== null) printedConfig += `\n\tcallbacks.onError: ${this.callbacks.onError?.name ?? void 0}`;
			if (this.callbacks.onMeshAlter !== null) printedConfig += `\n\tcallbacks.onMeshAlter: ${this.callbacks.onMeshAlter?.name ?? void 0}`;
			if (this.callbacks.onLoad !== null) printedConfig += `\n\tcallbacks.onLoad: ${this.callbacks.onLoad?.name ?? void 0}`;
		}
	}
	static buildThreeMesh({ meshName, vertexFA, normalFA, uvFA, colorFA, indexUA, createMultiMaterial, geometryGroups, multiMaterial, materialMetaInfo }, materials, debugLogging) {
		const geometry = new BufferGeometry();
		geometry.setAttribute("position", new BufferAttribute(vertexFA, 3, false));
		if (normalFA !== null) geometry.setAttribute("normal", new BufferAttribute(normalFA, 3, false));
		if (uvFA !== null) geometry.setAttribute("uv", new BufferAttribute(uvFA, 2, false));
		if (colorFA !== null) geometry.setAttribute("color", new BufferAttribute(colorFA, 3, false));
		if (indexUA !== null) geometry.setIndex(new BufferAttribute(indexUA, 1, false));
		if (geometryGroups.length > 0) for (const geometryGroup of geometryGroups) geometry.addGroup(geometryGroup.materialGroupOffset, geometryGroup.materialGroupLength, geometryGroup.materialIndex);
		if (normalFA === null) geometry.computeVertexNormals();
		let material;
		if (materialMetaInfo.materialCloneInstructions.length > 0) for (const materialCloneInstruction of materialMetaInfo.materialCloneInstructions) material = MaterialUtils.cloneMaterial(materials, materialCloneInstruction, debugLogging);
		else material = materials.get(materialMetaInfo.materialName);
		const realMultiMaterials = [];
		if (createMultiMaterial) for (let i = 0; i < multiMaterial.length; i++) {
			const currentMultiMaterial = materials.get(multiMaterial[i]);
			if (currentMultiMaterial) realMultiMaterials[i] = currentMultiMaterial;
		}
		let mesh;
		const appliedMaterial = createMultiMaterial ? realMultiMaterials : material;
		if (materialMetaInfo.geometryType === 0) mesh = new Mesh(geometry, appliedMaterial);
		else if (materialMetaInfo.geometryType === 1) mesh = new LineSegments(geometry, appliedMaterial);
		else mesh = new Points(geometry, appliedMaterial);
		if (mesh) mesh.name = meshName;
		return mesh;
	}
	_onProgress(text) {
		if (this.callbacks.onProgress) this.callbacks.onProgress(text);
		else this.parser._onProgress(text);
	}
	_onError(error) {
		if (this.callbacks.onError) this.callbacks.onError(error);
		else this.parser._onError(error.message);
	}
	_onMeshAlter(mesh, _materialMetaInfo) {
		if (this.callbacks.onMeshAlter) this.callbacks.onMeshAlter(mesh, this.baseObject3d);
	}
	_onLoad() {
		if (this.callbacks.onLoad) this.callbacks.onLoad(this.baseObject3d);
	}
};
// node_modules/.pnpm/wwobjloader2@6.2.1_three@0.186.1/node_modules/wwobjloader2/dist/OBJLoader2Parallel.js
/**
* Creates a new OBJLoader2Parallel. Use it to load OBJ data from files or to parse OBJ data from arraybuffer.
* It extends {@link OBJLoader2} with the capability to run the parser in a web worker.
*
* @param [LoadingManager] manager The loadingManager for the loader to use. Default is {@link LoadingManager}
* @constructor
*/
var OBJLoader2Parallel = class OBJLoader2Parallel extends OBJLoader2 {
	static OBJLOADER2_PARALLEL_VERSION = OBJLoader2.OBJLOADER2_VERSION;
	static DEFAULT_DEV_MODULE_WORKER_PATH = "./worker/OBJLoader2Worker.js";
	static DEFAULT_DEV_STANDARD_WORKER_PATH = "../lib/worker/OBJLoader2WorkerClassic.js";
	static DEFAULT_PROD_MODULE_WORKER_PATH = "./worker/OBJLoader2WorkerModule.js";
	static DEFAULT_PROD_STANDARD_WORKER_PATH = "./worker/OBJLoader2WorkerClassic.js";
	static TASK_NAME = "OBJLoader2Worker";
	moduleWorker = true;
	workerUrl = OBJLoader2Parallel.getModuleWorkerDefaultUrl();
	terminateWorkerOnLoad = false;
	workerTask;
	/**
	*
	* @param {LoadingManager} [manager]
	*/
	constructor(manager) {
		super(manager);
	}
	/**
	* Set whether jsm modules in workers should be used. This requires browser support
	* which is availableminall major browser apart from Firefox.
	*
	* @param {boolean} moduleWorker If the worker is a module or a standard worker
	* @param {URL} workerUrl Provide complete worker URL otherwise relative path to this module may not be correct
	* @return {OBJLoader2Parallel}
	*/
	setWorkerUrl(moduleWorker, workerUrl) {
		this.moduleWorker = moduleWorker === true;
		this.workerUrl = workerUrl;
		return this;
	}
	static getModuleWorkerDefaultUrl() {
		return new URL(OBJLoader2Parallel.DEFAULT_PROD_MODULE_WORKER_PATH, import.meta.url);
	}
	static getStandardWorkerDefaultUrl() {
		return new URL(OBJLoader2Parallel.DEFAULT_PROD_STANDARD_WORKER_PATH, import.meta.url);
	}
	/**
	* Request termination of worker once parser is finished.
	*
	* @param {boolean} terminateWorkerOnLoad True or false.
	* @return {OBJLoader2Parallel}
	*/
	setTerminateWorkerOnLoad(terminateWorkerOnLoad) {
		this.terminateWorkerOnLoad = terminateWorkerOnLoad === true;
		return this;
	}
	/**
	* See {@link OBJLoader2.load}
	*/
	load(url, onLoad, onProgress, onError, onMeshAlter) {
		const interceptOnLoad = (object3d) => {
			if (object3d.name === "OBJLoader2ParallelDummy") {
				if (this.parser.isDebugLoggingEnabled()) {}
			} else if (onLoad) onLoad(object3d);
			else throw new Error("\"onLoad\" callback was not provided. Aborting...");
		};
		OBJLoader2.prototype.load.call(this, url, interceptOnLoad, onProgress, onError, onMeshAlter);
	}
	/**
	* See {@link OBJLoader2.parse}
	* The callback onLoad needs to be set to be able to receive the content if used in parallel mode.
	*/
	parse(objToParse) {
		if (this.parser.isLoggingEnabled()) "" + OBJLoader2Parallel.OBJLOADER2_PARALLEL_VERSION;
		this.printCallbackConfig();
		this.initWorkerParse(objToParse);
		const dummy = new Object3D();
		dummy.name = "OBJLoader2ParallelDummy";
		return dummy;
	}
	async initWorkerParse(objToParse) {
		this.workerTask = new WorkerTask({
			taskName: OBJLoader2Parallel.TASK_NAME,
			workerId: 1,
			workerConfig: {
				$type: "WorkerConfigParams",
				workerType: this.moduleWorker ? "module" : "classic",
				blob: false,
				url: this.workerUrl
			},
			verbose: this.parser.isDebugLoggingEnabled()
		});
		try {
			await this.initWorker();
			if (this.parser.isDebugLoggingEnabled()) {}
			this.executeWorker(objToParse);
		} catch (e) {
			console.error(e);
		}
	}
	/**
	* Provide instructions on what is to be contained in the worker.
	*
	* @return {Promise<void>}
	* @private
	*/
	initWorker() {
		const dataPayload = new DataPayload();
		dataPayload.message.params = { logging: {
			enabled: this.parser.isLoggingEnabled(),
			debug: this.parser.isDebugLoggingEnabled()
		} };
		this.workerTask.connectWorker();
		return this.workerTask.initWorker({ message: WorkerTaskMessage.fromPayload(dataPayload) });
	}
	async executeWorker(objToParse) {
		const execMessage = WorkerTaskMessage.createEmpty();
		const dataPayload = new DataPayload();
		dataPayload.message.params = {
			modelName: this.modelName,
			useIndices: this.useIndices,
			disregardNormals: this.disregardNormals,
			materialPerSmoothingGroup: this.materialPerSmoothingGroup,
			useOAsMesh: this.useOAsMesh,
			logging: {
				enabled: this.parser.isLoggingEnabled(),
				debug: this.parser.isDebugLoggingEnabled()
			}
		};
		dataPayload.message.buffers?.set("modelData", objToParse);
		dataPayload.message.params.materialNames = new Set(Array.from(this.materialStore.getMaterials().keys()));
		execMessage.addPayload(dataPayload);
		const transferables = WorkerTaskMessage.pack(execMessage.payloads, false);
		try {
			await this.workerTask?.executeWorker({
				message: execMessage,
				onIntermediateConfirm: (message) => {
					this.onWorkerMessage(message);
				},
				onComplete: (message) => {
					this.onWorkerMessage(message);
					if (this.terminateWorkerOnLoad) this.workerTask.dispose();
				},
				transferables
			});
		} catch (e) {
			console.error(e);
		}
	}
	/**
	*
	* @param {Mesh} mesh
	* @param {object} materialMetaInfo
	*/
	onWorkerMessage(message) {
		const wtm = WorkerTaskMessage.unpack(message, false);
		if (wtm.cmd === WorkerTaskCommandResponse.INTERMEDIATE_CONFIRM) {
			const dataPayload = wtm.payloads.length === 1 ? wtm.payloads[0] : void 0;
			if (dataPayload && dataPayload.message.params) {
				const preparedMesh = dataPayload.message.params.preparedMesh;
				const mesh = OBJLoader2.buildThreeMesh(preparedMesh, this.materialStore.getMaterials(), this.parser.isDebugLoggingEnabled());
				if (mesh) {
					this._onMeshAlter(mesh, preparedMesh.materialMetaInfo);
					this.baseObject3d.add(mesh);
				}
			} else console.error("Received intermediate message without a proper payload");
		} else if (wtm.cmd === WorkerTaskCommandResponse.EXECUTE_COMPLETE) this._onLoad();
		else console.error(`Received unknown command: ${wtm.cmd}`);
	}
};
// node_modules/.pnpm/wwobjloader2@6.2.1_three@0.186.1/node_modules/wwobjloader2/dist/MtlObjBridge.js
var MtlObjBridge = class MtlObjBridge {
	link(processResult, assetLoader) {
		if (typeof assetLoader.setMaterials === "function") assetLoader.setMaterials(MtlObjBridge.addMaterialsFromMtlLoader(processResult));
	}
	/**
	* Returns the array instance of {@link Material}.
	*
	* @param {MTLLoader.MaterialCreator} materialCreator instance of MTLLoader
	*/
	static addMaterialsFromMtlLoader(materialCreator) {
		materialCreator.preload();
		return materialCreator.materials;
	}
};
// node_modules/.pnpm/wwobjloader2@6.2.1_three@0.186.1/node_modules/wwobjloader2/lib/worker/OBJLoader2WorkerModule.js?url
var OBJLoader2WorkerModule_default = new URL("OBJLoader2WorkerModule-DTMpvldF.js", import.meta.url).href;
// packages/viewport3d/src/load3d/MeshModelAdapter.ts
var MeshModelAdapter = class {
	kind = "mesh";
	extensions = [
		"stl",
		"fbx",
		"obj",
		"gltf",
		"glb"
	];
	capabilities = {
		fitToViewer: true,
		requiresMaterialRebuild: false,
		gizmoTransform: true,
		lighting: true,
		exportable: true,
		materialModes: [
			"original",
			"clay",
			"normal",
			"wireframe"
		],
		fitTargetSize: 5
	};
	gltfLoader = new GLTFLoader().register(previewTexturesPlugin);
	mtlLoader = new MTLLoader();
	fbxLoader = new FBXLoader();
	stlLoader = new STLLoader();
	async load(ctx, path, filename, fetchBytes) {
		const extension = filename.split(".").pop()?.toLowerCase();
		const object = await (extension === "stl" ? this.loadSTL(ctx, path, fetchBytes) : extension === "fbx" ? this.loadFBX(ctx, path, fetchBytes) : extension === "obj" ? this.loadOBJ(ctx, path, filename, fetchBytes) : extension === "gltf" || extension === "glb" ? this.loadGLTF(ctx, path, fetchBytes) : Promise.resolve(null));
		return object ? {
			object,
			capabilities: this.capabilities
		} : null;
	}
	async loadSTL(ctx, path, fetchBytes) {
		this.stlLoader.setPath(path);
		const geometry = this.stlLoader.parse(await fetchBytes());
		ctx.setOriginalModel(geometry);
		geometry.computeVertexNormals();
		const mesh = new Mesh(geometry, ctx.standardMaterial);
		const group = new Group();
		group.add(mesh);
		return group;
	}
	async loadFBX(ctx, path, fetchBytes) {
		this.fbxLoader.setPath(path);
		const bytes = await fetchBytes();
		const fbxModel = this.fbxLoader.parse(bytes, path);
		ctx.setOriginalModel(fbxModel);
		const polygons = isBinaryFbx(bytes) ? readFbxPolygons(bytes) : [];
		fbxModel.traverse((child) => {
			if (child instanceof Mesh) {
				ctx.registerOriginalMaterial(child, child.material);
				if (child instanceof SkinnedMesh) child.frustumCulled = false;
				const faceSizes = matchFbxPolygons(polygons, child.geometry);
				if (faceSizes) registerFaceSizes(child.geometry, faceSizes);
			}
		});
		return fbxModel;
	}
	async loadOBJ(ctx, path, filename, fetchBytes) {
		const objLoader = new OBJLoader2Parallel();
		objLoader.setWorkerUrl(true, new URL(OBJLoader2WorkerModule_default, import.meta.url));
		objLoader.setTerminateWorkerOnLoad(true);
		objLoader.setBaseObject3d(new Object3D());
		if (ctx.materialMode === "original") try {
			this.mtlLoader.setPath(path);
			const mtlFileName = filename.replace(/\.obj$/i, ".mtl");
			const materials = await this.mtlLoader.loadAsync(mtlFileName);
			materials.preload();
			const materialsFromMtl = MtlObjBridge.addMaterialsFromMtlLoader(materials);
			objLoader.setMaterials(materialsFromMtl);
		} catch {
			console.warn("No MTL file found or error loading it, continuing without materials");
		}
		const model = await this.parseOBJ(objLoader, await fetchBytes());
		model.traverse((child) => {
			if (child instanceof Mesh) ctx.registerOriginalMaterial(child, child.material);
		});
		return model;
	}
	parseOBJ(objLoader, bytes) {
		return new Promise((resolve, reject) => {
			objLoader.setCallbackOnLoad(resolve);
			objLoader.parse(bytes.slice(0));
			rejectOnWorkerFailure(objLoader, reject);
		});
	}
	async loadGLTF(ctx, path, fetchBytes) {
		this.gltfLoader.setPath(path);
		const gltf = await this.gltfLoader.parseAsync(await fetchBytes(), path);
		ctx.setOriginalModel(gltf);
		gltf.scene.traverse((child) => {
			if (child instanceof Mesh) {
				if (!child.geometry.hasAttribute("normal")) child.geometry.computeVertexNormals();
				ctx.registerOriginalMaterial(child, child.material);
				if (child instanceof SkinnedMesh) child.frustumCulled = false;
				if (hasNgonEncoding(child)) registerFaceSizes(child.geometry, ngonEncodedFaceSizes(child.geometry));
			}
		});
		return gltf.scene;
	}
};
function rejectOnWorkerFailure(objLoader, reject) {
	const worker = objLoader.workerTask?.getWorker();
	if (!worker) return;
	const fail = (reason) => {
		worker.terminate();
		reject(reason);
	};
	worker.addEventListener("error", (event) => fail(event.error ?? new Error(event.message)));
	const postMessage = worker.postMessage.bind(worker);
	worker.postMessage = ((message, transfer) => {
		try {
			postMessage(message, transfer);
		} catch (error) {
			fail(error);
			throw error;
		}
	});
}
// packages/viewport3d/src/load3d/loader/ply.ts
function parsePLYHeader(lines) {
	let vertexCount = 0;
	let headerEndLine = 0;
	let hasColor = false;
	let xIndex = -1;
	let yIndex = -1;
	let zIndex = -1;
	let redIndex = -1;
	let greenIndex = -1;
	let blueIndex = -1;
	let propertyIndex = 0;
	for (let i = 0; i < lines.length; i++) {
		const line = lines[i].trim();
		if (line.startsWith("element vertex")) vertexCount = parseInt(line.split(/\s+/)[2]);
		else if (line.startsWith("property")) {
			const parts = line.split(/\s+/);
			const propName = parts[parts.length - 1];
			if (propName === "x") xIndex = propertyIndex;
			else if (propName === "y") yIndex = propertyIndex;
			else if (propName === "z") zIndex = propertyIndex;
			else if (propName === "red") {
				hasColor = true;
				redIndex = propertyIndex;
			} else if (propName === "green") greenIndex = propertyIndex;
			else if (propName === "blue") blueIndex = propertyIndex;
			propertyIndex++;
		} else if (line === "end_header") {
			headerEndLine = i;
			break;
		}
	}
	if (vertexCount === 0 || xIndex < 0 || yIndex < 0 || zIndex < 0) return null;
	return {
		vertexCount,
		hasColor,
		propertyIndices: {
			x: xIndex,
			y: yIndex,
			z: zIndex,
			red: redIndex,
			green: greenIndex,
			blue: blueIndex
		},
		headerEndLine
	};
}
function parsePLYVertices(lines, header) {
	const { vertexCount, hasColor, propertyIndices, headerEndLine } = header;
	const { x: xIndex, y: yIndex, z: zIndex } = propertyIndices;
	const { red: redIndex, green: greenIndex, blue: blueIndex } = propertyIndices;
	const positions = new Float32Array(vertexCount * 3);
	const colors = hasColor ? new Float32Array(vertexCount * 3) : null;
	let vertexIndex = 0;
	for (let i = headerEndLine + 1; i < lines.length && vertexIndex < vertexCount; i++) {
		const line = lines[i].trim();
		if (!line) continue;
		const parts = line.split(/\s+/);
		if (parts.length < 3) continue;
		const posIndex = vertexIndex * 3;
		positions[posIndex] = parseFloat(parts[xIndex]);
		positions[posIndex + 1] = parseFloat(parts[yIndex]);
		positions[posIndex + 2] = parseFloat(parts[zIndex]);
		if (hasColor && colors && redIndex >= 0 && greenIndex >= 0 && blueIndex >= 0) {
			if (parts.length > Math.max(redIndex, greenIndex, blueIndex)) {
				colors[posIndex] = parseInt(parts[redIndex]) / 255;
				colors[posIndex + 1] = parseInt(parts[greenIndex]) / 255;
				colors[posIndex + 2] = parseInt(parts[blueIndex]) / 255;
			}
		}
		vertexIndex++;
	}
	return {
		positions,
		colors,
		vertexCount: vertexIndex
	};
}
/**
* Parse ASCII PLY data from an ArrayBuffer
* Returns positions and colors as typed arrays
*/
function parseASCIIPLY(arrayBuffer) {
	const lines = new TextDecoder().decode(arrayBuffer).split("\n");
	const header = parsePLYHeader(lines);
	if (!header) return null;
	return parsePLYVertices(lines, header);
}
/**
* Check if PLY data is in ASCII format
*/
function isPLYAsciiFormat(arrayBuffer) {
	return new TextDecoder().decode(arrayBuffer.slice(0, 500)).includes("format ascii");
}
var PLY_HEADER_SCAN_BYTES = 65536;
var GAUSSIAN_SPLAT_PROPERTIES = [
	"scale_0",
	"scale_1",
	"scale_2",
	"rot_0",
	"rot_1",
	"rot_2",
	"rot_3"
];
function readPLYHeaderLines(arrayBuffer) {
	const lines = new TextDecoder("latin1").decode(arrayBuffer.slice(0, PLY_HEADER_SCAN_BYTES)).split("\n").map((line) => line.trim());
	const end = lines.indexOf("end_header");
	if (lines[0] !== "ply" || end < 0) return null;
	return lines.slice(0, end);
}
function vertexPropertyNames(headerLines) {
	const names = /* @__PURE__ */ new Set();
	let inVertexElement = false;
	for (const line of headerLines) {
		const parts = line.split(/\s+/);
		if (parts[0] === "element") inVertexElement = parts[1] === "vertex";
		else if (inVertexElement && parts[0] === "property") names.add(parts[parts.length - 1]);
	}
	return names;
}
function isGaussianSplatPLY(arrayBuffer) {
	const headerLines = readPLYHeaderLines(arrayBuffer);
	if (!headerLines) return false;
	if (headerLines.some((line) => line.startsWith("format ascii"))) return false;
	const properties = vertexPropertyNames(headerLines);
	return GAUSSIAN_SPLAT_PROPERTIES.every((name) => properties.has(name));
}
// packages/viewport3d/src/load3d/loader/FastPLYLoader.ts
/**
* Fast ASCII PLY Loader
* Optimized for simple ASCII PLY files with position and color data
* 4-5x faster than Three.js PLYLoader for ASCII files
*/
var FastPLYLoader = class {
	parse(arrayBuffer) {
		const plyData = parseASCIIPLY(arrayBuffer);
		if (!plyData) throw new Error("Failed to parse PLY data");
		const geometry = new BufferGeometry();
		geometry.setAttribute("position", new BufferAttribute(plyData.positions, 3));
		if (plyData.colors) geometry.setAttribute("color", new BufferAttribute(plyData.colors, 3));
		return geometry;
	}
};
// packages/viewport3d/src/load3d/PointCloudModelAdapter.ts
var POINT_CLOUD_CAPABILITIES = {
	fitToViewer: true,
	requiresMaterialRebuild: true,
	gizmoTransform: false,
	lighting: true,
	exportable: true,
	materialModes: [
		"original",
		"pointCloud",
		"normal",
		"wireframe"
	],
	fitTargetSize: 5
};
var PointCloudModelAdapter = class {
	getPLYEngine;
	kind = "pointCloud";
	extensions = ["ply"];
	capabilities = POINT_CLOUD_CAPABILITIES;
	plyLoader = new PLYLoader();
	fastPlyLoader = new FastPLYLoader();
	constructor(getPLYEngine) {
		this.getPLYEngine = getPLYEngine;
	}
	async load(ctx, path, _filename, fetchBytes) {
		const arrayBuffer = await fetchBytes();
		const plyGeometry = isPLYAsciiFormat(arrayBuffer) && this.getPLYEngine() === "fastply" ? this.fastPlyLoader.parse(arrayBuffer) : (this.plyLoader.setPath(path), this.plyLoader.parse(arrayBuffer));
		ctx.setOriginalModel(plyGeometry);
		if (!plyGeometry.hasAttribute("normal")) plyGeometry.computeVertexNormals();
		const hasVertexColors = plyGeometry.hasAttribute("color");
		const hasFaces = (plyGeometry.index?.count ?? 0) > 0;
		return {
			object: ctx.materialMode === "pointCloud" || !hasFaces ? buildPointsGroup(ctx, plyGeometry, hasVertexColors) : buildMeshGroup(ctx, plyGeometry, hasVertexColors),
			capabilities: hasFaces ? POINT_CLOUD_CAPABILITIES : {
				...POINT_CLOUD_CAPABILITIES,
				materialModes: ["pointCloud"]
			}
		};
	}
};
function buildPointsGroup(ctx, geometry, hasVertexColors) {
	geometry.computeBoundingSphere();
	if (geometry.boundingSphere) {
		const { center, radius } = geometry.boundingSphere;
		geometry.translate(-center.x, -center.y, -center.z);
		if (radius > 0) {
			const scale = 1 / radius;
			geometry.scale(scale, scale, scale);
		}
	}
	const pointMaterial = hasVertexColors ? new PointsMaterial({
		size: .005,
		vertexColors: true,
		sizeAttenuation: true
	}) : new PointsMaterial({
		size: .005,
		color: 13421772,
		sizeAttenuation: true
	});
	const points = new Points(geometry, pointMaterial);
	ctx.registerOriginalMaterial(points, pointMaterial);
	const group = new Group();
	group.add(points);
	return group;
}
function buildMeshGroup(ctx, geometry, hasVertexColors) {
	const material = hasVertexColors ? new MeshStandardMaterial({
		vertexColors: true,
		metalness: 0,
		roughness: .5,
		side: 2
	}) : ctx.standardMaterial.clone();
	if (!hasVertexColors && material instanceof MeshStandardMaterial) material.side = 2;
	const mesh = new Mesh(geometry, material);
	ctx.registerOriginalMaterial(mesh, material);
	const group = new Group();
	group.add(mesh);
	return group;
}
function buildPointCloudForMaterialMode(originalGeometry, mode, standardMaterial, originalMaterials) {
	const geometry = originalGeometry.clone();
	const hasVertexColors = geometry.hasAttribute("color");
	const ctx = {
		setOriginalModel: () => {},
		registerOriginalMaterial: (mesh, material) => originalMaterials.set(mesh, material),
		standardMaterial,
		materialMode: mode
	};
	if (mode === "pointCloud") return buildPointsGroup(ctx, geometry, hasVertexColors);
	const group = buildMeshGroup(ctx, geometry, hasVertexColors);
	if (mode === "normal" || mode === "wireframe") {
		const mesh = group.children[0];
		mesh.material = mode === "normal" ? new MeshNormalMaterial({
			flatShading: false,
			side: 2
		}) : new MeshBasicMaterial({
			color: 16777215,
			wireframe: true
		});
	}
	return group;
}
// packages/viewport3d/src/load3d/SceneModelManager.ts
function isResourceRenderable(object) {
	return object instanceof Mesh || object instanceof Points || object instanceof Line;
}
var extraHolders = /* @__PURE__ */ new WeakMap();
function materialsOf(renderable) {
	return Array.isArray(renderable.material) ? renderable.material : [renderable.material];
}
function releaseOrDispose(resource) {
	const holders = extraHolders.get(resource) ?? 0;
	if (holders === 0) resource.dispose();
	else if (holders === 1) extraHolders.delete(resource);
	else extraHolders.set(resource, holders - 1);
}
function disposeObject3D(object, preservedMaterials, preservedTextures = /* @__PURE__ */ new Set()) {
	const preserved = preservedMaterials instanceof Material ? /* @__PURE__ */ new Set([preservedMaterials]) : preservedMaterials;
	const resources = /* @__PURE__ */ new Set();
	object.traverse((child) => {
		if (!isResourceRenderable(child)) return;
		if (child instanceof SkinnedMesh) child.skeleton.dispose();
		if (child instanceof InstancedMesh) child.dispose();
		resources.add(child.geometry);
		for (const material of materialsOf(child)) {
			if (preserved.has(material)) continue;
			for (const [, texture] of materialTextures(material)) if (!preservedTextures.has(texture)) resources.add(texture);
			material.dispose();
		}
	});
	for (const resource of resources) releaseOrDispose(resource);
}
function shareObject3DResources(object) {
	const resources = /* @__PURE__ */ new Set();
	object.traverse((child) => {
		if (!isResourceRenderable(child)) return;
		resources.add(child.geometry);
		child.material = Array.isArray(child.material) ? child.material.map((material) => material.clone()) : child.material.clone();
		for (const material of materialsOf(child)) for (const [, texture] of materialTextures(material)) resources.add(texture);
	});
	for (const resource of resources) extraHolders.set(resource, (extraHolders.get(resource) ?? 0) + 1);
}
var SceneModelManager = class {
	currentModel = null;
	originalModel = null;
	originalRotation = null;
	currentUpDirection = "original";
	materialMode = "original";
	originalMaterials = /* @__PURE__ */ new WeakMap();
	normalMaterial;
	standardMaterial;
	wireframeMaterial;
	occluderMaterial;
	depthMaterial;
	clayMaterial;
	originalFileName = null;
	originalURL = null;
	appliedTexture = null;
	ownsAppliedTexture = true;
	textureLoader;
	skeletonHelper = null;
	showSkeleton = false;
	scene;
	viewState;
	eventManager;
	activeCamera;
	setupCamera;
	setupGizmo;
	getCurrentCapabilities;
	getBoundsFromAdapter;
	disposeModelViaAdapter;
	getDefaultCameraPose;
	quadWireframe = new QuadWireframeManager();
	get preservedMaterials() {
		return /* @__PURE__ */ new Set([
			this.normalMaterial,
			this.standardMaterial,
			this.wireframeMaterial,
			this.depthMaterial,
			this.clayMaterial,
			this.occluderMaterial
		]);
	}
	constructor(scene, viewState, eventManager, getActiveCamera, setupCamera, setupGizmo, getCurrentCapabilities = () => DEFAULT_MODEL_CAPABILITIES, getBoundsFromAdapter = () => null, disposeModelViaAdapter = () => {}, getDefaultCameraPose = () => null) {
		this.scene = scene;
		this.viewState = viewState;
		this.eventManager = eventManager;
		this.activeCamera = getActiveCamera();
		this.setupCamera = setupCamera;
		this.textureLoader = new TextureLoader();
		this.setupGizmo = setupGizmo;
		this.getCurrentCapabilities = getCurrentCapabilities;
		this.getBoundsFromAdapter = getBoundsFromAdapter;
		this.disposeModelViaAdapter = disposeModelViaAdapter;
		this.getDefaultCameraPose = getDefaultCameraPose;
		this.normalMaterial = new MeshNormalMaterial({
			flatShading: false,
			side: 2,
			normalScale: new Vector2(1, 1),
			transparent: false,
			opacity: 1
		});
		this.wireframeMaterial = new MeshBasicMaterial({
			color: 16777215,
			wireframe: true,
			transparent: false,
			opacity: 1
		});
		this.occluderMaterial = new MeshBasicMaterial({
			colorWrite: false,
			side: 2,
			polygonOffset: true,
			polygonOffsetFactor: 1,
			polygonOffsetUnits: 1
		});
		this.depthMaterial = new MeshDepthMaterial({
			depthPacking: BasicDepthPacking,
			side: 2
		});
		this.depthMaterial.onBeforeCompile = (shader) => {
			shader.uniforms.cameraType = { value: this.activeCamera instanceof OrthographicCamera ? 1 : 0 };
			shader.fragmentShader = `
                uniform float cameraType;
                ${shader.fragmentShader}
              `;
			shader.fragmentShader = shader.fragmentShader.replace(/gl_FragColor\s*=\s*vec4\(\s*vec3\(\s*1.0\s*-\s*fragCoordZ\s*\)\s*,\s*opacity\s*\)\s*;/, `
                  float depth = 1.0 - fragCoordZ;
                  if (cameraType > 0.5) {
                    depth = pow(depth, 400.0);
                  } else {
                    depth = pow(depth, 0.6);
                  }
                  gl_FragColor = vec4(vec3(depth), opacity);
                `);
		};
		this.depthMaterial.customProgramCacheKey = () => {
			return this.activeCamera instanceof OrthographicCamera ? "ortho" : "persp";
		};
		this.standardMaterial = this.createSTLMaterial();
		this.clayMaterial = new MeshStandardMaterial({
			color: 8947848,
			metalness: 0,
			roughness: .9,
			flatShading: false,
			side: 2
		});
	}
	init() {}
	dispose() {
		this.clearModel();
		this.quadWireframe.dispose();
		this.normalMaterial.dispose();
		this.standardMaterial.dispose();
		this.wireframeMaterial.dispose();
		this.occluderMaterial.dispose();
		this.depthMaterial.dispose();
		this.clayMaterial.dispose();
	}
	createSTLMaterial() {
		return new MeshStandardMaterial({
			color: 8421504,
			metalness: .1,
			roughness: .8,
			flatShading: false,
			side: 2
		});
	}
	borrowAppliedTexture(texture, takeOwnership = false) {
		if (this.ownsAppliedTexture) this.appliedTexture?.dispose();
		[this.appliedTexture, this.ownsAppliedTexture] = [texture, takeOwnership];
	}
	appliedTexturesToPreserve() {
		return this.ownsAppliedTexture || !this.appliedTexture ? /* @__PURE__ */ new Set() : /* @__PURE__ */ new Set([this.appliedTexture]);
	}
	removeAllMainModelsFromScene() {
		this.quadWireframe.clear();
		const oldMainModels = [];
		this.scene.traverse((obj) => {
			if (obj.name === "MainModel") oldMainModels.push(obj);
		});
		oldMainModels.forEach((oldModel) => {
			this.restoreOriginalMaterials(oldModel);
			disposeObject3D(oldModel, this.preservedMaterials, this.appliedTexturesToPreserve());
			this.disposeModelViaAdapter(oldModel);
			this.scene.remove(oldModel);
		});
	}
	restoreOriginalMaterials(model) {
		const preserved = this.preservedMaterials;
		model.traverse((child) => {
			if (!(child instanceof Mesh)) return;
			const original = this.originalMaterials.get(child);
			if (!original || original === child.material) return;
			const replaced = Array.isArray(child.material) ? child.material : [child.material];
			for (const material of replaced) if (!preserved.has(material)) material.dispose();
			child.material = original;
		});
	}
	rebuildForMaterialMode(mode) {
		if (!(this.originalModel instanceof BufferGeometry)) return;
		this.removeAllMainModelsFromScene();
		this.currentModel = null;
		const newModel = buildPointCloudForMaterialMode(this.originalModel, mode, this.standardMaterial, this.originalMaterials);
		newModel.name = "MainModel";
		if (mode !== "pointCloud") {
			const box = new Box3().setFromObject(newModel);
			const size = box.getSize(new Vector3());
			const center = box.getCenter(new Vector3());
			const maxDim = Math.max(size.x, size.y, size.z);
			const scale = this.getCurrentCapabilities().fitTargetSize / maxDim;
			newModel.scale.multiplyScalar(scale);
			box.setFromObject(newModel);
			box.getCenter(center);
			box.getSize(size);
			newModel.position.set(-center.x, -box.min.y, -center.z);
		}
		this.scene.add(newModel);
		this.currentModel = newModel;
		this.eventManager.emitEvent("materialModeChange", mode);
	}
	setMaterialMode(mode) {
		if (!this.currentModel || mode === this.materialMode) return;
		this.materialMode = mode;
		if (this.getCurrentCapabilities().requiresMaterialRebuild) {
			this.rebuildForMaterialMode(mode);
			return;
		}
		if (mode === "depth") this.viewState.outputColorSpace = LinearSRGBColorSpace;
		else this.viewState.outputColorSpace = SRGBColorSpace;
		this.currentModel.visible = true;
		this.currentModel.traverse((child) => {
			if (child instanceof Mesh) switch (mode) {
				case "depth":
					if (!this.originalMaterials.has(child)) this.originalMaterials.set(child, child.material);
					child.material = this.depthMaterial;
					break;
				case "normal":
					if (!this.originalMaterials.has(child)) this.originalMaterials.set(child, child.material);
					child.material = this.normalMaterial;
					break;
				case "wireframe":
					if (!this.originalMaterials.has(child)) this.originalMaterials.set(child, child.material);
					child.material = this.wireframeMaterial;
					break;
				case "clay":
					if (!this.originalMaterials.has(child)) this.originalMaterials.set(child, child.material);
					child.material = this.clayMaterial;
					break;
				case "original":
				case "pointCloud": {
					const originalMaterial = this.originalMaterials.get(child);
					if (originalMaterial) child.material = originalMaterial;
					else if (this.appliedTexture) child.material = new MeshStandardMaterial({
						map: this.appliedTexture,
						metalness: .1,
						roughness: .8,
						side: 2
					});
					else child.material = this.standardMaterial;
					break;
				}
			}
		});
		this.syncQuadWireframe(mode);
		this.eventManager.emitEvent("materialModeChange", mode);
	}
	clearQuadWireframe() {
		this.quadWireframe.clear();
	}
	syncQuadWireframe(mode) {
		if (mode !== "wireframe") {
			this.quadWireframe.hide();
			return;
		}
		if (!this.currentModel) return;
		for (const mesh of this.quadWireframe.show(this.currentModel)) mesh.material = this.occluderMaterial;
	}
	setupModelMaterials(model) {
		model.traverse((child) => {
			if (child instanceof Mesh) this.originalMaterials.set(child, child.material);
		});
		this.setMaterialMode("original");
	}
	disposeCurrentModel() {
		const model = this.currentModel;
		if (!model) return;
		const appliedTextures = this.appliedTexture ? /* @__PURE__ */ new Set([this.appliedTexture]) : /* @__PURE__ */ new Set();
		this.quadWireframe.clear();
		this.scene.remove(model);
		this.restoreOriginalMaterials(model);
		disposeObject3D(model, this.preservedMaterials, appliedTextures);
		this.disposeModelViaAdapter(model);
		const { originalFileName, originalURL } = this;
		this.reset();
		this.originalFileName = originalFileName;
		this.originalURL = originalURL;
	}
	clearModel() {
		this.quadWireframe.clear();
		const objectsToRemove = [];
		for (const object of Array.from(this.scene.children)) if (!(object instanceof GridHelper || object instanceof Light || object instanceof Camera || object instanceof SparkRenderer || object.name === "GizmoTransformControls")) objectsToRemove.push(object);
		objectsToRemove.forEach((obj) => {
			this.scene.remove(obj);
			this.restoreOriginalMaterials(obj);
			disposeObject3D(obj, this.preservedMaterials, this.appliedTexturesToPreserve());
			this.disposeModelViaAdapter(obj);
		});
		this.reset();
	}
	reset() {
		this.currentModel = null;
		this.originalModel = null;
		this.originalRotation = null;
		this.currentUpDirection = "original";
		this.setMaterialMode("original");
		this.originalFileName = null;
		this.originalURL = null;
		if (this.appliedTexture && this.ownsAppliedTexture) this.appliedTexture.dispose();
		this.appliedTexture = null;
		this.ownsAppliedTexture = true;
		if (this.skeletonHelper) {
			this.scene.remove(this.skeletonHelper);
			this.skeletonHelper.dispose();
			this.skeletonHelper = null;
		}
		this.showSkeleton = false;
		this.originalMaterials = /* @__PURE__ */ new WeakMap();
	}
	hasSkeleton() {
		if (!this.currentModel) return false;
		let found = false;
		this.currentModel.traverse((child) => {
			if (child instanceof SkinnedMesh) found = true;
		});
		return found;
	}
	setShowSkeleton(show) {
		this.showSkeleton = show;
		if (show) {
			if (!this.skeletonHelper && this.currentModel) {
				const rootBones = [];
				const skinnedMeshes = [];
				this.currentModel.traverse((child) => {
					if (child instanceof Bone && !(child.parent instanceof Bone)) rootBones.push(child);
					else if (child instanceof SkinnedMesh) skinnedMeshes.push(child);
				});
				const skeletonRoot = rootBones.at(0) ?? skinnedMeshes.at(0);
				if (skeletonRoot) {
					this.skeletonHelper = new SkeletonHelper(skeletonRoot);
					this.scene.add(this.skeletonHelper);
				}
			} else if (this.skeletonHelper) this.skeletonHelper.visible = true;
		} else if (this.skeletonHelper) this.skeletonHelper.visible = false;
		this.eventManager.emitEvent("skeletonVisibilityChange", show);
	}
	addModelToScene(model) {
		this.currentModel = model;
		model.name = "MainModel";
		this.scene.add(this.currentModel);
	}
	computeWorldBounds(model) {
		return this.getBoundsFromAdapter(model) ?? new Box3().setFromObject(model);
	}
	getCurrentBounds() {
		if (!this.currentModel) return null;
		return this.computeWorldBounds(this.currentModel);
	}
	async setupModel(model) {
		this.currentModel = model;
		model.name = "MainModel";
		if (!this.getCurrentCapabilities().fitToViewer) {
			const pose = this.getDefaultCameraPose();
			if (pose) {
				this.scene.add(model);
				this.setupCamera(pose.size, pose.center);
				return;
			}
		}
		this.scene.add(model);
		const pendingMaterialMode = this.materialMode;
		this.setupModelMaterials(model);
		if (pendingMaterialMode !== "original") this.setMaterialMode(pendingMaterialMode);
		const validModes = this.getCurrentCapabilities().materialModes;
		if (validModes.length > 0 && !validModes.includes(this.materialMode)) {
			this.materialMode = validModes[0];
			this.eventManager.emitEvent("materialModeChange", this.materialMode);
		}
		if (this.currentUpDirection !== "original") this.setUpDirection(this.currentUpDirection);
		const box = this.computeWorldBounds(model);
		const size = box.getSize(new Vector3());
		const center = box.getCenter(new Vector3());
		this.setupCamera(size, center);
		this.setupGizmo(model);
	}
	fitToViewer() {
		if (!this.currentModel || !this.getCurrentCapabilities().fitToViewer) return;
		const model = this.currentModel;
		model.scale.set(1, 1, 1);
		model.position.set(0, 0, 0);
		model.rotation.set(0, 0, 0);
		const box = this.computeWorldBounds(model);
		const size = box.getSize(new Vector3());
		const center = box.getCenter(new Vector3());
		const maxDim = Math.max(size.x, size.y, size.z);
		if (maxDim === 0) return;
		const scale = this.getCurrentCapabilities().fitTargetSize / maxDim;
		model.scale.set(scale, scale, scale);
		const scaledBox = this.computeWorldBounds(model);
		scaledBox.getCenter(center);
		scaledBox.getSize(size);
		model.position.set(-center.x, -scaledBox.min.y, -center.z);
		this.originalRotation = null;
		if (this.currentUpDirection !== "original") this.setUpDirection(this.currentUpDirection);
		const newBox = this.computeWorldBounds(model);
		const newSize = newBox.getSize(new Vector3());
		const newCenter = newBox.getCenter(new Vector3());
		this.setupCamera(newSize, newCenter);
		this.setupGizmo(model);
	}
	setOriginalModel(model) {
		this.originalModel = model;
	}
	setUpDirection(direction) {
		if (!this.currentModel) return;
		const directionChanged = this.currentUpDirection !== direction;
		this.originalRotation ??= this.currentModel.rotation.clone();
		this.currentUpDirection = direction;
		this.currentModel.rotation.copy(this.originalRotation);
		switch (direction) {
			case "original": break;
			case "-x":
				this.currentModel.rotation.z = Math.PI / 2;
				break;
			case "+x":
				this.currentModel.rotation.z = -Math.PI / 2;
				break;
			case "-y":
				this.currentModel.rotation.x = Math.PI;
				break;
			case "+y": break;
			case "-z":
				this.currentModel.rotation.x = Math.PI / 2;
				break;
			case "+z": this.currentModel.rotation.x = -Math.PI / 2;
		}
		this.eventManager.emitEvent("upDirectionChange", direction);
		if (directionChanged) this.setupGizmo(this.currentModel);
	}
};
export { isGaussianSplatPLY as a, createAdapterRef as c, withFullResolutionTextures as d, PointCloudModelAdapter as i, fetchModelData as l, disposeObject3D as n, MeshModelAdapter as o, shareObject3DResources as r, DEFAULT_MODEL_CAPABILITIES as s, SceneModelManager as t, isNotFoundError as u };
