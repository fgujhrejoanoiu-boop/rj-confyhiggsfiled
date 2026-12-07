(function() {
	// node_modules/.pnpm/es-toolkit@1.49.0/node_modules/es-toolkit/dist/promise/semaphore.mjs
	/**
	* A counting semaphore for async functions that manages available permits.
	* Semaphores are mainly used to limit the number of concurrent async tasks.
	*
	* Each `acquire` operation takes a permit or waits until one is available.
	* Each `release` operation adds a permit, potentially allowing a waiting task to proceed.
	*
	* The semaphore ensures fairness by maintaining a FIFO (First In, First Out) order for acquirers.
	*
	* @example
	* const sema = new Semaphore(2);
	*
	* async function task() {
	*   await sema.acquire();
	*   try {
	*     // This code can only be executed by two tasks at the same time
	*   } finally {
	*     sema.release();
	*   }
	* }
	*
	* task();
	* task();
	* task(); // This task will wait until one of the previous tasks releases the semaphore.
	*/
	var Semaphore = class {
		/**
		* The maximum number of concurrent operations allowed.
		* @type {number}
		*/
		capacity;
		/**
		* The number of available permits.
		* @type {number}
		*/
		available;
		deferredTasks = [];
		/**
		* Creates an instance of Semaphore.
		* @param capacity - The maximum number of concurrent operations allowed.
		*
		* @example
		* const sema = new Semaphore(3); // Allows up to 3 concurrent operations.
		*/
		constructor(capacity) {
			this.capacity = capacity;
			this.available = capacity;
		}
		/**
		* Acquires a semaphore, blocking if necessary until one is available.
		* @returns A promise that resolves when the semaphore is acquired.
		*
		* @example
		* const sema = new Semaphore(1);
		*
		* async function criticalSection() {
		*   await sema.acquire();
		*   try {
		*     // This code section cannot be executed simultaneously
		*   } finally {
		*     sema.release();
		*   }
		* }
		*/
		async acquire() {
			if (this.available > 0) {
				this.available--;
				return;
			}
			return new Promise((resolve) => {
				this.deferredTasks.push(resolve);
			});
		}
		/**
		* Releases a semaphore, allowing one more operation to proceed.
		*
		* @example
		* const sema = new Semaphore(1);
		*
		* async function task() {
		*   await sema.acquire();
		*   try {
		*     // This code can only be executed by two tasks at the same time
		*   } finally {
		*     sema.release(); // Allows another waiting task to proceed.
		*   }
		* }
		*/
		release() {
			const deferredTask = this.deferredTasks.shift();
			if (deferredTask != null) {
				deferredTask();
				return;
			}
			if (this.available < this.capacity) this.available++;
		}
	};
	// node_modules/.pnpm/es-toolkit@1.49.0/node_modules/es-toolkit/dist/array/limitAsync.mjs
	/**
	* Wraps an async function to limit the number of concurrent executions.
	*
	* This function creates a wrapper around an async callback that ensures at most
	* `concurrency` number of executions can run simultaneously. Additional calls will
	* wait until a slot becomes available.
	*
	* @template F - The type of the async function to wrap.
	* @param callback The async function to wrap with concurrency control.
	* @param concurrency Maximum number of concurrent executions allowed.
	* @returns A wrapped version of the callback with concurrency limiting.
	* @example
	* const limitedFetch = limitAsync(async (url) => {
	*   return await fetch(url);
	* }, 3);
	*
	* // Only 3 fetches will run concurrently
	* const urls = ['url1', 'url2', 'url3', 'url4', 'url5'];
	* await Promise.all(urls.map(url => limitedFetch(url)));
	*
	* @example
	* const processItem = async (item) => {
	*   // Expensive async operation
	*   return await heavyComputation(item);
	* };
	*
	* const limitedProcess = limitAsync(processItem, 2);
	* const items = [1, 2, 3, 4, 5];
	* // At most 2 items will be processed concurrently
	* await Promise.all(items.map(item => limitedProcess(item)));
	*/
	function limitAsync(callback, concurrency) {
		const semaphore = new Semaphore(concurrency);
		return async function(...args) {
			try {
				await semaphore.acquire();
				return await callback.apply(this, args);
			} finally {
				semaphore.release();
			}
		};
	}
	// src/renderer/extensions/vueNodes/utils/imageAnimation.ts
	function ascii(bytes, start, length) {
		return String.fromCharCode(...bytes.subarray(start, start + length));
	}
	function isAnimatedPng(bytes) {
		const view = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
		for (let offset = 8; offset + 8 <= bytes.length;) {
			const type = ascii(bytes, offset + 4, 4);
			if (type === "acTL") return true;
			if (type === "IDAT") return false;
			offset += 12 + view.getUint32(offset);
		}
		return false;
	}
	function isAnimatedWebp(bytes) {
		return ascii(bytes, 12, 4) === "VP8X" && (bytes[20] & 2) !== 0;
	}
	function isAvifSequence(bytes) {
		const view = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
		const boxEnd = Math.min(view.getUint32(0), bytes.length);
		for (let offset = 8; offset + 4 <= boxEnd; offset += 4) if (offset !== 12 && ascii(bytes, offset, 4) === "avis") return true;
		return false;
	}
	function isAnimatedImage(bytes) {
		if (ascii(bytes, 0, 3) === "GIF") return true;
		if (ascii(bytes, 1, 3) === "PNG") return isAnimatedPng(bytes);
		if (ascii(bytes, 0, 4) === "RIFF" && ascii(bytes, 8, 4) === "WEBP") return isAnimatedWebp(bytes);
		if (ascii(bytes, 4, 4) === "ftyp") return isAvifSequence(bytes);
		return false;
	}
	// src/renderer/extensions/vueNodes/utils/downscaleImage.worker.ts
	async function downscale({ source, maxEdge }) {
		const response = await fetch(source);
		if (!response.ok) return void 0;
		const blob = await response.blob();
		const full = await createImageBitmap(blob);
		const originalSize = {
			width: full.width,
			height: full.height
		};
		try {
			const scale = maxEdge / Math.max(full.width, full.height);
			if (scale >= 1 || isAnimatedImage(new Uint8Array(await blob.arrayBuffer()))) return { originalSize };
			const canvas = new OffscreenCanvas(Math.round(full.width * scale), Math.round(full.height * scale));
			const ctx = canvas.getContext("2d");
			if (!ctx) return void 0;
			ctx.imageSmoothingQuality = "high";
			ctx.drawImage(full, 0, 0, canvas.width, canvas.height);
			return {
				originalSize,
				blob: await canvas.convertToBlob({
					type: "image/webp",
					quality: .9
				})
			};
		} finally {
			full.close();
		}
	}
	self.onmessage = limitAsync(async (event) => {
		const result = await downscale(event.data).catch(() => void 0);
		const message = {
			id: event.data.id,
			result
		};
		self.postMessage(message);
	}, 1);
})();
