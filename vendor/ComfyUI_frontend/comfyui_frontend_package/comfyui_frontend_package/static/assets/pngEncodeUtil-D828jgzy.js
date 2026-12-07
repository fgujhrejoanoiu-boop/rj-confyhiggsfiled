import "./rolldown-runtime-BRpiWFbD.js";
// packages/mask-editor/src/pngEncodeUtil.ts
var PNG_SIGNATURE = new Uint8Array([
	137,
	80,
	78,
	71,
	13,
	10,
	26,
	10
]);
var CRC_TABLE = /* @__PURE__ */ new Uint32Array(256);
for (let n = 0; n < 256; n++) {
	let c = n;
	for (let k = 0; k < 8; k++) c = c & 1 ? 3988292384 ^ c >>> 1 : c >>> 1;
	CRC_TABLE[n] = c;
}
function crc32(...parts) {
	let crc = 4294967295;
	for (const part of parts) for (const byte of part) crc = CRC_TABLE[(crc ^ byte) & 255] ^ crc >>> 8;
	return (crc ^ 4294967295) >>> 0;
}
function u32be(value) {
	return new Uint8Array([
		value >>> 24 & 255,
		value >>> 16 & 255,
		value >>> 8 & 255,
		value & 255
	]);
}
function pngChunk(type, data) {
	const typeBytes = new TextEncoder().encode(type);
	return [
		u32be(data.length),
		typeBytes,
		data,
		u32be(crc32(typeBytes, data))
	];
}
async function zlibDeflate(bytes) {
	const compressor = new CompressionStream("deflate");
	const writer = compressor.writable.getWriter();
	const writeDone = writer.write(bytes).then(() => writer.close());
	const chunks = [];
	const reader = compressor.readable.getReader();
	for (;;) {
		const { done, value } = await reader.read();
		if (done) break;
		chunks.push(value);
	}
	await writeDone;
	const total = chunks.reduce((sum, chunk) => sum + chunk.length, 0);
	const out = new Uint8Array(total);
	let offset = 0;
	for (const chunk of chunks) {
		out.set(chunk, offset);
		offset += chunk.length;
	}
	return out;
}
async function encodeRgbaAsPng(image) {
	const { width, height, data } = image;
	const bytesPerRow = width * 4;
	const raw = new Uint8Array(height * (bytesPerRow + 1));
	for (let y = 0; y < height; y++) {
		const rowStart = y * (bytesPerRow + 1);
		raw[rowStart] = 0;
		raw.set(data.subarray(y * bytesPerRow, (y + 1) * bytesPerRow), rowStart + 1);
	}
	const ihdr = /* @__PURE__ */ new Uint8Array(13);
	ihdr.set(u32be(width), 0);
	ihdr.set(u32be(height), 4);
	ihdr[8] = 8;
	ihdr[9] = 6;
	const idat = await zlibDeflate(raw);
	return new Blob([
		PNG_SIGNATURE,
		...pngChunk("IHDR", ihdr),
		...pngChunk("IDAT", idat),
		...pngChunk("IEND", /* @__PURE__ */ new Uint8Array(0))
	], { type: "image/png" });
}
async function insertPngTextChunk(png, keyword, text) {
	const ihdrLength = await png.slice(PNG_SIGNATURE.length, PNG_SIGNATURE.length + 4).arrayBuffer();
	const ihdrEnd = PNG_SIGNATURE.length + 12 + new DataView(ihdrLength).getUint32(0);
	const data = new TextEncoder().encode(`${keyword}\0\0\0\0\0${text}`);
	return new Blob([
		png.slice(0, ihdrEnd),
		...pngChunk("iTXt", data),
		png.slice(ihdrEnd)
	], { type: "image/png" });
}
export { insertPngTextChunk as n, encodeRgbaAsPng as t };
