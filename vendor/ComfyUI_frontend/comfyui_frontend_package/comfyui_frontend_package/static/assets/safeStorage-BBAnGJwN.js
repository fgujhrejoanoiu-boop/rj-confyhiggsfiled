import "./rolldown-runtime-BRpiWFbD.js";
// src/base/storage/safeStorage.ts
function isQuotaExceeded(error) {
	return error instanceof DOMException && (error.name === "QuotaExceededError" || error.name === "NS_ERROR_DOM_QUOTA_REACHED" || error.code === 22 || error.code === 1014);
}
function readNative(kind) {
	try {
		return globalThis[kind];
	} catch {
		return;
	}
}
function isReadable(storage) {
	try {
		storage.getItem("__comfy_storage_probe__");
		return true;
	} catch {
		return false;
	}
}
function createMemoryStorage() {
	const data = /* @__PURE__ */ new Map();
	return {
		get length() {
			return data.size;
		},
		clear: () => data.clear(),
		getItem: (key) => data.get(key) ?? null,
		key: (index) => [...data.keys()][index] ?? null,
		removeItem: (key) => {
			data.delete(key);
		},
		setItem: (key, value) => {
			data.set(key, value);
		}
	};
}
var SafeStorage = class {
	chain;
	resolved;
	memory;
	constructor(chain) {
		this.chain = chain;
	}
	resolve() {
		const selected = this.resolved;
		if (selected !== void 0 && selected !== "memory") {
			const storage = readNative(selected);
			if (storage) return {
				backend: selected,
				storage
			};
		}
		if (selected !== "memory") {
			const start = selected === void 0 ? 0 : this.chain.indexOf(selected) + 1;
			for (const backend of this.chain.slice(start)) {
				const storage = readNative(backend);
				if (storage && isReadable(storage)) {
					this.resolved = backend;
					return {
						backend,
						storage
					};
				}
			}
			this.resolved = "memory";
		}
		return {
			backend: "memory",
			storage: this.memory ??= createMemoryStorage()
		};
	}
	reset() {
		this.resolved = void 0;
		this.memory = void 0;
	}
	get backend() {
		return this.resolve().backend;
	}
	get isPersistent() {
		return this.backend !== "memory";
	}
	getItem(key) {
		const outcome = this.read(key);
		return outcome.ok ? outcome.value : null;
	}
	read(key) {
		try {
			return {
				ok: true,
				value: this.resolve().storage.getItem(key)
			};
		} catch (error) {
			return {
				ok: false,
				error
			};
		}
	}
	setItem(key, value) {
		return this.write(key, value).result;
	}
	write(key, value) {
		try {
			this.resolve().storage.setItem(key, value);
			return { result: "ok" };
		} catch (error) {
			return {
				result: isQuotaExceeded(error) ? "quota-exceeded" : "failed",
				error
			};
		}
	}
	removeItem(key) {
		this.remove(key);
	}
	remove(key) {
		try {
			this.resolve().storage.removeItem(key);
			return { ok: true };
		} catch (error) {
			return {
				ok: false,
				error
			};
		}
	}
	keys() {
		try {
			const storage = this.resolve().storage;
			const keys = [];
			for (let i = 0; i < storage.length; i++) {
				const key = storage.key(i);
				if (key !== null) keys.push(key);
			}
			return keys;
		} catch {
			return [];
		}
	}
	asStorage() {
		return this.resolve().storage;
	}
	isStorageArea(area) {
		if (!area) return false;
		try {
			return area === this.resolve().storage;
		} catch {
			return false;
		}
	}
};
var safeLocalStorage = new SafeStorage(["localStorage", "sessionStorage"]);
var safeSessionStorage = new SafeStorage(["sessionStorage"]);
export { safeSessionStorage as n, safeLocalStorage as t };
