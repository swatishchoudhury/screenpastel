import type { CanvasSize } from "./canvas";

export interface Screenshot extends CanvasSize {
  src: string;
  hasTransparency: boolean;
}

function hasTransparency(source: HTMLImageElement | HTMLCanvasElement) {
  const sample = document.createElement("canvas");
  sample.width = Math.min(128, source.width);
  sample.height = Math.min(128, source.height);
  const ctx = sample.getContext("2d");
  if (!ctx || !sample.width || !sample.height) return false;
  try {
    ctx.drawImage(source, 0, 0, sample.width, sample.height);
    const { data } = ctx.getImageData(0, 0, sample.width, sample.height);
    for (let i = 3; i < data.length; i += 4) {
      if (data[i] < 250) return true;
    }
  } catch {
    return false;
  }
  return false;
}

export function prepareScreenshot(
  source: HTMLImageElement | HTMLCanvasElement,
): Screenshot {
  const { width, height } = source;
  const ratio = Math.min(1, 800 / Math.max(width, height));
  return {
    src:
      source instanceof HTMLImageElement
        ? source.src
        : source.toDataURL("image/png"),
    width: width * ratio,
    height: height * ratio,
    hasTransparency: hasTransparency(source),
  };
}
