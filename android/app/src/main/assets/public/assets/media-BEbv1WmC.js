import { ft as createLucideIcon } from "./index-Cfvm4k6A.js";
/**
* @license lucide-react v0.546.0 - ISC
*
* This source code is licensed under the ISC license.
* See the LICENSE file in the root directory of this source tree.
*/
var ImagePlus = createLucideIcon("image-plus", [
	["path", {
		d: "M16 5h6",
		key: "1vod17"
	}],
	["path", {
		d: "M19 2v6",
		key: "4bpg5p"
	}],
	["path", {
		d: "M21 11.5V19a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h7.5",
		key: "1ue2ih"
	}],
	["path", {
		d: "m21 15-3.086-3.086a2 2 0 0 0-2.828 0L6 21",
		key: "1xmnt7"
	}],
	["circle", {
		cx: "9",
		cy: "9",
		r: "2",
		key: "af1f0g"
	}]
]);
// src/lib/media.ts
async function compressImageToDataUrl(file, maxWidth = 1e3, quality = .78) {
	if (![
		"image/jpeg",
		"image/png",
		"image/webp"
	].includes(file.type)) throw new Error("Only JPEG, PNG, and WebP images are supported.");
	const dataUrl = await new Promise((resolve, reject) => {
		const reader = new FileReader();
		reader.onload = () => resolve(String(reader.result));
		reader.onerror = () => reject(/* @__PURE__ */ new Error("Failed to read image file"));
		reader.readAsDataURL(file);
	});
	const img = await new Promise((resolve, reject) => {
		const el = new Image();
		el.onload = () => resolve(el);
		el.onerror = () => reject(/* @__PURE__ */ new Error("Failed to decode image"));
		el.src = dataUrl;
	});
	const scale = Math.min(1, maxWidth / Math.max(img.width, 1));
	const targetW = Math.max(1, Math.round(img.width * scale));
	const targetH = Math.max(1, Math.round(img.height * scale));
	const canvas = document.createElement("canvas");
	canvas.width = targetW;
	canvas.height = targetH;
	const ctx = canvas.getContext("2d");
	if (!ctx) throw new Error("Canvas unavailable");
	ctx.fillStyle = "#FFFFFF";
	ctx.fillRect(0, 0, targetW, targetH);
	ctx.drawImage(img, 0, 0, targetW, targetH);
	let out = canvas.toDataURL("image/jpeg", quality);
	if (out.length > 36e4) out = canvas.toDataURL("image/jpeg", .58);
	if (out.length > 42e4) throw new Error("Compressed image is still too large. Please pick a smaller image.");
	return out;
}
export { ImagePlus as n, compressImageToDataUrl as t };
