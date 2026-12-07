// src/platform/workflow/deploy/constants.ts
var DEPLOY_TO_COMFY_API_ACTION_ID = "deploy-as-api";
var MEDIA_BASE = "https://media.comfy.org/website/cloud-deploy";
var DEPLOY_VIDEO_SOURCES = [{
	src: `${MEDIA_BASE}/cloud-deploy-1280.webm`,
	type: "video/webm"
}, {
	src: `${MEDIA_BASE}/cloud-deploy-1280.mp4`,
	type: "video/mp4"
}];
var DEPLOY_VIDEO_POSTER_SRC = `${MEDIA_BASE}/cloud-deploy-poster.jpg`;
export { DEPLOY_VIDEO_POSTER_SRC as n, DEPLOY_VIDEO_SOURCES as r, DEPLOY_TO_COMFY_API_ACTION_ID as t };
