import "./rolldown-runtime-BRpiWFbD.js";
import { Fr as useStorage } from "./vendor-reka-ui-CdjMsLQH.js";
import { n as safeSessionStorage, t as safeLocalStorage } from "./safeStorage-BBAnGJwN.js";
// src/platform/storage/useSafeStorage.ts
/** VueUse `useStorage` bound to `safeLocalStorage`; never throws when storage is blocked. */
function useSafeLocalStorage(key, defaults, options) {
	return useStorage(key, defaults, safeLocalStorage.asStorage(), options);
}
function useSafeSessionStorage(key, defaults, options) {
	return useStorage(key, defaults, safeSessionStorage.asStorage(), options);
}
export { useSafeSessionStorage as n, useSafeLocalStorage as t };
