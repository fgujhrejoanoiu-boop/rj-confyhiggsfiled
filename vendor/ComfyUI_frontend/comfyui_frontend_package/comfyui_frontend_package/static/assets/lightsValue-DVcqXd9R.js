import "./rolldown-runtime-BRpiWFbD.js";
import { t as clamp } from "./clamp-D6K3QEp8.js";
// packages/viewport3d/src/lightInfo/types.ts
var LIGHT_TYPES = [
	"directional",
	"point",
	"spot"
];
var LIGHT_TYPE_LABEL_KEYS = {
	directional: "lightInfo.directional",
	point: "lightInfo.point",
	spot: "lightInfo.spot"
};
function createDefaultLight(type) {
	if (type === "point") return {
		type,
		color: "#ffffff",
		intensity: 25,
		position: {
			x: 1.2,
			y: 2,
			z: 1.2
		},
		radius: .1
	};
	if (type === "spot") return {
		type,
		color: "#ffffff",
		intensity: 25,
		position: {
			x: 1.2,
			y: 2,
			z: 1.2
		},
		target: {
			x: 0,
			y: 0,
			z: 0
		},
		innerConeAngle: 30,
		outerConeAngle: 45,
		radius: .1
	};
	return {
		type: "directional",
		color: "#ffffff",
		intensity: 1.5,
		position: {
			x: 0,
			y: 1.8,
			z: 1.8
		},
		target: {
			x: 0,
			y: 0,
			z: 0
		},
		radius: .5
	};
}
function cloneLight(light) {
	return {
		...light,
		position: { ...light.position },
		...light.target ? { target: { ...light.target } } : {}
	};
}
function cloneLights(lights) {
	return lights.map(cloneLight);
}
function lightTarget(light) {
	return light.target ?? {
		x: 0,
		y: 0,
		z: 0
	};
}
// packages/viewport3d/src/lightInfo/lightsValue.ts
var MIN_OUTER_CONE_ANGLE = 1;
var MAX_CONE_ANGLE = 90;
function isLightType(value) {
	return typeof value === "string" && LIGHT_TYPES.includes(value);
}
function toVec3(value, fallback) {
	const v = value;
	const num = (n, d) => typeof n === "number" && Number.isFinite(n) ? n : d;
	return {
		x: num(v?.x, fallback.x),
		y: num(v?.y, fallback.y),
		z: num(v?.z, fallback.z)
	};
}
function toFinite(value, fallback) {
	return typeof value === "number" && Number.isFinite(value) ? value : fallback;
}
var HEX_COLOR = /^#(?:[0-9a-fA-F]{3}|[0-9a-fA-F]{6})$/;
function toColor(value, fallback) {
	return typeof value === "string" && HEX_COLOR.test(value) ? value : fallback;
}
function coneAngles(raw, defaults) {
	const outer = clamp(toFinite(raw.outerConeAngle, defaults.outerConeAngle ?? 45), MIN_OUTER_CONE_ANGLE, MAX_CONE_ANGLE);
	return {
		innerConeAngle: clamp(toFinite(raw.innerConeAngle, defaults.innerConeAngle ?? 30), 0, outer),
		outerConeAngle: outer
	};
}
function typeSpecificFields(raw, defaults) {
	const range = toFinite(raw.range, 0);
	return {
		...defaults.type !== "point" && { target: toVec3(raw.target, defaults.target ?? {
			x: 0,
			y: 0,
			z: 0
		}) },
		...defaults.type !== "directional" && range > 0 && { range },
		...defaults.type === "spot" && coneAngles(raw, defaults)
	};
}
function normalizeLight(value) {
	if (typeof value !== "object" || value === null) return null;
	const raw = value;
	if (!isLightType(raw.type)) return null;
	const defaults = createDefaultLight(raw.type);
	return {
		type: raw.type,
		color: toColor(raw.color, defaults.color),
		intensity: Math.max(0, toFinite(raw.intensity, defaults.intensity)),
		position: toVec3(raw.position, defaults.position),
		...typeSpecificFields(raw, defaults),
		radius: Math.max(0, toFinite(raw.radius, defaults.radius ?? 0)),
		...raw.castShadow === false && { castShadow: false }
	};
}
function normalizeLightsValue(value) {
	if (!Array.isArray(value)) return [];
	return value.map(normalizeLight).filter((light) => light !== null);
}
export { createDefaultLight as a, cloneLights as i, LIGHT_TYPES as n, lightTarget as o, LIGHT_TYPE_LABEL_KEYS as r, normalizeLightsValue as t };
