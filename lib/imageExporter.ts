import { toSvg } from "html-to-image";
import { type CanvasSize, previewSize } from "./canvas";

function includeInExport(node: HTMLElement) {
  if (!(node instanceof Element)) return true;
  if (node.hasAttribute("data-export-ignore")) return false;
  if (node instanceof HTMLImageElement && node.crossOrigin) return false;
  const style = getComputedStyle(node);
  return style.display !== "none" && style.opacity !== "0";
}

function hasVisiblePixels(canvas: HTMLCanvasElement) {
  const sample = document.createElement("canvas");
  sample.width = sample.height = 128;
  const context = sample.getContext("2d");
  if (!context) return false;
  context.drawImage(canvas, 0, 0, sample.width, sample.height);
  const { data } = context.getImageData(0, 0, sample.width, sample.height);
  for (let i = 3; i < data.length; i += 4) {
    if (data[i] !== 0) return true;
  }
  return false;
}

// WebKit may decode the SVG before painting embedded images.
async function waitForStablePaint(image: HTMLImageElement) {
  const probe = document.createElement("canvas");
  probe.width = probe.height = 128;
  const ctx = probe.getContext("2d", { willReadFrequently: true });
  if (!ctx) return;
  let last: Uint8ClampedArray | undefined;
  let unchanged = 0;
  for (let frame = 0; frame < 10; frame++) {
    ctx.clearRect(0, 0, 128, 128);
    ctx.drawImage(image, 0, 0, 128, 128);
    const pixels = ctx.getImageData(0, 0, 128, 128).data;
    const previous = last;
    unchanged =
      previous && pixels.every((v, i) => v === previous[i]) ? unchanged + 1 : 0;
    if (unchanged === 2) return;
    last = pixels;
    await new Promise<void>((resolve) =>
      requestAnimationFrame(() => resolve()),
    );
  }
}

async function renderPng(element: HTMLElement, size: CanvasSize) {
  const { width, height } = previewSize(size);
  if (!element.getClientRects().length)
    throw new Error("The canvas is hidden.");
  const isMockup = !!element.querySelector("[data-device-pose]");
  const image = new Image();
  image.src = await toSvg(element, {
    width,
    height,
    skipFonts: true,
    filter: includeInExport,
  });
  await image.decode();

  await waitForStablePaint(image);

  for (const software of [false, true]) {
    const canvas = document.createElement("canvas");
    canvas.width = size.width;
    canvas.height = size.height;
    try {
      const context = canvas.getContext("2d", { willReadFrequently: software });
      if (!context) continue;
      await new Promise<void>((resolve) =>
        requestAnimationFrame(() => resolve()),
      );
      context.drawImage(image, 0, 0, canvas.width, canvas.height);
      if (isMockup && !hasVisiblePixels(canvas)) continue;
      const png = await new Promise<Blob | null>((resolve) =>
        canvas.toBlob(resolve, "image/png"),
      );
      if (png) return png;
    } finally {
      canvas.width = canvas.height = 0;
    }
  }
  throw new Error("The browser could not render the image.");
}

export async function exportImage(element: HTMLElement, size: CanvasSize) {
  const png = await renderPng(element, size);
  const now = new Date();
  const date = [now.getFullYear(), now.getMonth() + 1, now.getDate()];
  const time = [now.getHours(), now.getMinutes(), now.getSeconds()];
  const timestamp = [...date, ...time]
    .map((value) => String(value).padStart(2, "0"))
    .join("-");
  const link = document.createElement("a");
  link.href = URL.createObjectURL(png);
  link.download = `screenpastel-${timestamp}.png`;
  try {
    link.click();
  } finally {
    setTimeout(() => URL.revokeObjectURL(link.href), 60000);
  }
}

export async function copyImage(element: HTMLElement, size: CanvasSize) {
  try {
    if (!navigator.clipboard?.write || !window.ClipboardItem) return false;
    await navigator.clipboard.write([
      new ClipboardItem({ "image/png": renderPng(element, size) }),
    ]);
    return true;
  } catch (err) {
    console.error("Copy failed:", err);
    return false;
  }
}
