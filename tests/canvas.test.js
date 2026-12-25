import { expect, test } from "bun:test";
import {
  artworkFilterBounds,
  DEFAULT_CANVAS,
  fitArtwork,
  previewSize,
  projectArtworkPoint,
  scaleByDistance,
} from "../lib/canvas";

test("the sharpening region covers the canvas after moving and scaling", () => {
  const artwork = { width: 320, height: 480 };
  const canvasSize = { width: 911, height: 1237 };
  const canvas = previewSize(canvasSize);
  const positionX = 85;
  const positionY = -72;
  for (const scale of [0.2, 1, 2.75]) {
    const bounds = artworkFilterBounds(
      { canvasSize, positionX, positionY },
      artwork,
      scale,
    );
    const left = (bounds.x - artwork.width / 2) * scale + positionX;
    const top = (bounds.y - artwork.height / 2) * scale + positionY;
    expect(left).toBeLessThan(-canvas.width / 2);
    expect(top).toBeLessThan(-canvas.height / 2);
    expect(left + bounds.width * scale).toBeGreaterThan(canvas.width / 2);
    expect(top + bounds.height * scale).toBeGreaterThan(canvas.height / 2);
  }
});

test("projected width accounts for near and far edges as a screen turns", () => {
  const width = (rotateY) => {
    const pose = { rotation: 0, rotateX: 0, rotateY, rotateZ: 0 };
    const edge = (x) => projectArtworkPoint(x, 0, 0, pose, 1000).x;
    return edge(100) - edge(-100);
  };
  expect(width(0)).toBe(200);
  expect(width(60)).toBeCloseTo(100 / (1 - 0.0075), 6);
  expect(width(90)).toBeCloseTo(0, 6);
  expect(width(100)).toBeCloseTo(-width(80), 6);
});

test("roll is applied before tilt and perspective", () => {
  const pose = { rotation: 0, rotateX: 30, rotateY: 0, rotateZ: 90 };
  const point = projectArtworkPoint(100, 0, 0, pose, 1000);
  expect(point.x).toBeCloseTo(0, 6);
  expect(point.y).toBeCloseTo((50 * Math.sqrt(3)) / 0.95, 6);
});

test("canvas resizing preserves the pixel scale of existing artwork", () => {
  for (const canvas of [
    DEFAULT_CANVAS,
    { width: 1920, height: 1080 },
    { width: 3840, height: 2160 },
    { width: 911, height: 1237 },
  ]) {
    const preview = previewSize(canvas);
    expect(canvas.width / preview.width).toBe(4);
    expect(canvas.height / preview.height).toBe(4);
  }
});

test("new mockups initially fit the selected canvas", () => {
  const square = { width: 1080, height: 1080 };
  const phone = { width: 220, height: 456 };
  const fitted = fitArtwork(square, phone, 60, true);
  expect(fitted * phone.height).toBeLessThan(previewSize(square).height);
  expect(fitted).toBeLessThan(fitArtwork(DEFAULT_CANVAS, phone, 60, true));
});

test("nonstandard canvas dimensions keep their ratio in portrait and landscape", () => {
  const portrait = previewSize({ width: 911, height: 1237 });
  const landscape = previewSize({ width: 1237, height: 911 });
  expect(portrait.height).toBe(1237 / 4);
  expect(portrait.width / portrait.height).toBeCloseTo(911 / 1237);
  expect(portrait.width).toBe(landscape.height);
});

test("padding scales artwork inside the same canvas", () => {
  const canvas = Object.freeze({ ...DEFAULT_CANVAS });
  const image = { width: 800, height: 500 };
  const padded = fitArtwork(canvas, image, 60, false);
  expect(padded * image.width).toBeCloseTo(680);
  expect(padded).toBeLessThan(fitArtwork(canvas, image, 0, false));
  expect(previewSize(canvas)).toEqual({ width: 800, height: 600 });
  expect(
    fitArtwork({ width: 200, height: 1600 }, image, 200, true),
  ).toBeGreaterThan(0);
});

test("pinching uses relative distance, independent of canvas zoom", () => {
  expect(scaleByDistance(1, 76, 114)).toBe(1.5);
  expect(scaleByDistance(1, 152, 228)).toBe(1.5);
  expect(scaleByDistance(1.5, 114, 76)).toBe(1);
  expect(scaleByDistance(0.8, 30, 50)).toBe(1.33);
});

test("pinch and handle resizing stay within the same scale limits", () => {
  expect(scaleByDistance(1, 100, 0)).toBe(0.1);
  expect(scaleByDistance(1.5, 10, 80)).toBe(3);
  expect(scaleByDistance(1.25, 0, 5)).toBe(1.25);
});
