import "./rolldown-runtime-BRpiWFbD.js";
import { O as unknown, S as object, T as string, a as _enum, d as custom, l as array, u as boolean, x as number } from "./vendor-zod-D92eNrQO.js";
// src/extensions/core/load3d/model3dOutput.ts
var zVector3 = object({
	x: number(),
	y: number(),
	z: number()
});
var zQuaternion = zVector3.extend({ w: number() });
var zCameraShape = object({
	position: zVector3,
	target: zVector3,
	zoom: number(),
	cameraType: _enum(["perspective", "orthographic"]),
	quaternion: zQuaternion.optional(),
	useCustomUp: boolean().optional(),
	customUp: zVector3.optional(),
	fov: number().optional(),
	aspect: number().optional(),
	near: number().optional(),
	far: number().optional(),
	frustum: object({
		left: number(),
		right: number(),
		top: number(),
		bottom: number()
	}).optional()
});
var zCameraState = custom((value) => zCameraShape.safeParse(value).success);
var zModelTransform = object({
	position: zVector3,
	quaternion: zQuaternion,
	scale: zVector3
});
var zLoadFolder = _enum(["output", "temp"]);
var zModel3DItem = object({
	filename: string().min(1),
	subfolder: string().optional().catch(void 0),
	type: zLoadFolder.optional().catch(void 0)
});
var zOptionalList = array(unknown()).optional().catch(void 0);
var zModel3DNodeOutput = object({
	"3d": zOptionalList,
	camera_info: zOptionalList,
	model_3d_info: zOptionalList,
	result: zOptionalList
});
function parseOptional(schema, value) {
	const parsed = schema.safeParse(value);
	return parsed.success ? parsed.data : void 0;
}
function readModel3DOutput(output) {
	const parsed = zModel3DNodeOutput.safeParse(output);
	if (!parsed.success) return null;
	const { "3d": items, camera_info, model_3d_info, result } = parsed.data;
	const parsedItem = zModel3DItem.safeParse(items?.[0]);
	if (parsedItem.success) {
		const item = parsedItem.data;
		return {
			filePath: item.subfolder ? `${item.subfolder}/${item.filename}` : item.filename,
			folder: item.type,
			cameraState: parseOptional(zCameraState, camera_info?.[0]),
			modelTransform: parseOptional(zModelTransform, model_3d_info?.[0])
		};
	}
	const [filePath, cameraInfo, modelInfo] = result ?? [];
	if (typeof filePath !== "string" || !filePath) return null;
	return {
		filePath,
		cameraState: parseOptional(zCameraState, cameraInfo),
		modelTransform: parseOptional(zModelTransform, Array.isArray(modelInfo) ? modelInfo[0] : void 0)
	};
}
window.comfyAPI = window.comfyAPI || {};
window.comfyAPI.model3dOutput = window.comfyAPI.model3dOutput || {};
window.comfyAPI.model3dOutput.readModel3DOutput = readModel3DOutput;
export { readModel3DOutput as t };
