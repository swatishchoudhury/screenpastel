import type { EditorState } from "./types";

export interface CanvasSize {
  width: number;
  height: number;
}

export const DEFAULT_CANVAS: CanvasSize = { width: 3200, height: 2400 };
export const MAX_CANVAS_EDGE = 16384;

export function previewSize({ width, height }: CanvasSize): CanvasSize {
  return { width: width / 4, height: height / 4 };
}

// A rotated frame and its shadow can extend well outside the original box.
// Map the visible canvas back into the filter's local coordinates, leaving
// room for the neighboring pixels sampled by the sharpening kernel.
export function artworkFilterBounds(
  {
    canvasSize,
    positionX,
    positionY,
  }: Pick<EditorState, "canvasSize" | "positionX" | "positionY">,
  artwork: CanvasSize,
  scale: number,
) {
  const canvas = previewSize(canvasSize);
  const margin = 2;
  return {
    x: artwork.width / 2 - (canvas.width / 2 + positionX + margin) / scale,
    y: artwork.height / 2 - (canvas.height / 2 + positionY + margin) / scale,
    width: (canvas.width + 2 * margin) / scale,
    height: (canvas.height + 2 * margin) / scale,
  };
}

// Match CSS perspective() rotate() rotateX() rotateY() rotateZ() from right to left.
export function projectArtworkPoint(
  x: number,
  y: number,
  z: number,
  {
    rotation,
    rotateX,
    rotateY,
    rotateZ,
  }: Pick<EditorState, "rotation" | "rotateX" | "rotateY" | "rotateZ">,
  distance: number,
) {
  const rad = Math.PI / 180;
  const rz = rotateZ * rad;
  const ry = rotateY * rad;
  const rx = rotateX * rad;
  const r2d = rotation * rad;
  const x1 = x * Math.cos(rz) - y * Math.sin(rz);
  const y1 = x * Math.sin(rz) + y * Math.cos(rz);
  const x2 = x1 * Math.cos(ry) + z * Math.sin(ry);
  const z2 = -x1 * Math.sin(ry) + z * Math.cos(ry);
  const y3 = y1 * Math.cos(rx) - z2 * Math.sin(rx);
  const z3 = y1 * Math.sin(rx) + z2 * Math.cos(rx);
  const p = distance / Math.max(1, distance - z3);
  return {
    x: (x2 * Math.cos(r2d) - y3 * Math.sin(r2d)) * p,
    y: (x2 * Math.sin(r2d) + y3 * Math.cos(r2d)) * p,
  };
}

export function fitArtwork(
  initialCanvas: CanvasSize,
  artwork: CanvasSize,
  padding: number,
  device: boolean,
) {
  if (!artwork.width || !artwork.height) return 1;
  const { width, height } = previewSize(initialCanvas);
  const shortSide = Math.min(width, height);
  const relativeSize = Math.max(width, height) / 800;
  const inset = Math.min(padding * relativeSize, shortSide * 0.48);
  const fit = Math.min(
    (width - 2 * inset) / artwork.width,
    (height - 2 * inset) / artwork.height,
  );
  // Reserve space for hardware projecting out of the screen plane, such as the keyboard.
  const deviceLimit = 1.25 * relativeSize * (1 - (2 * inset) / shortSide);
  return device ? Math.min(fit, deviceLimit) : fit;
}

export const MIN_ARTWORK_SCALE = 0.1;
export const MAX_ARTWORK_SCALE = 3;

export function scaleByDistance(
  initial: number,
  startDistance: number,
  distance: number,
) {
  if (startDistance <= 0) return initial;
  const next = initial * (distance / startDistance);
  return Number(
    Math.max(MIN_ARTWORK_SCALE, Math.min(MAX_ARTWORK_SCALE, next)).toFixed(2),
  );
}
