import "./rolldown-runtime-BRpiWFbD.js";
import { n as useRemoteConfigStore } from "./remoteConfigStore-ClYoBq9k.js";
// src/config/firebase.ts
var DEV_CONFIG = {
	apiKey: "AIzaSyDa_YMeyzV0SkVe92vBZ1tVikWBmOU5KVE",
	authDomain: "dreamboothy-dev.firebaseapp.com",
	databaseURL: "https://dreamboothy-dev-default-rtdb.firebaseio.com",
	projectId: "dreamboothy-dev",
	storageBucket: "dreamboothy-dev.appspot.com",
	messagingSenderId: "313257147182",
	appId: "1:313257147182:web:be38f6ebf74345fc7618bf",
	measurementId: "G-YEVSMYXSPY"
};
var BUILD_TIME_CONFIG = DEV_CONFIG;
function resolveFirebaseConfig() {
	const { firebase_config, firebase_env } = useRemoteConfigStore().config;
	if (firebase_config) return {
		source: "server",
		config: firebase_config
	};
	if (firebase_env === "dev") return {
		source: "server",
		config: DEV_CONFIG
	};
	return {
		source: "build-time",
		config: BUILD_TIME_CONFIG
	};
}
/** Whether {@link getFirebaseConfig} names the project from the server or falls back to the build. */
function getFirebaseConfigSource() {
	return resolveFirebaseConfig().source;
}
/**
* Firebase config for the current backend: the server's firebase_config (cloud builds),
* else the bundled DEV_CONFIG when the server reports a dev-tier backend, else the build-time default.
*/
function getFirebaseConfig() {
	return resolveFirebaseConfig().config;
}
export { getFirebaseConfigSource as n, getFirebaseConfig as t };
