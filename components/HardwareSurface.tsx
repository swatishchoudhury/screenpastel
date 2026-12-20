"use client";

import { useLayoutEffect, useRef } from "react";
import type { DeviceFrameType } from "../lib/data";
import type { FinishStyle } from "../lib/deviceFinishStyles";
import { LAPTOP, LAPTOP_KEYS } from "../lib/laptopGeometry";

type Metal = FinishStyle["edgeRgb"];
type Part =
  | DeviceFrameType
  | "keyboard"
  | "underside"
  | "laptop-base"
  | "upper-band"
  | "lower-band"
  | "stand"
  | "foot"
  | "chin";

const faces = {
  "device-iphone": { radius: 43, rail: 2.8 },
  "device-pixel": { radius: 31, rail: 2.1 },
  "device-ipad": { radius: 25, rail: 1.6 },
  "device-watch": { radius: 41, rail: 5.5 },
  "device-imac": { radius: 17, rail: 1.1 },
  "device-macbook": { radius: 15, rail: 1.4 },
};

function tint(rgb: Metal, light: number) {
  return (
    "rgb(" +
    rgb
      .map((v) =>
        Math.round(light < 0 ? v * (1 + light) : v + (255 - v) * light),
      )
      .join(",") +
    ")"
  );
}

type Stops = readonly (readonly [number, string])[];
function stops(gradient: CanvasGradient, values: Stops) {
  for (const [at, color] of values) gradient.addColorStop(at, color);
  return gradient;
}

let grainTile: HTMLCanvasElement | undefined;
function grain(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  opacity: number,
) {
  if (!grainTile) {
    grainTile = document.createElement("canvas");
    grainTile.width = grainTile.height = 64;
    const tile = grainTile.getContext("2d");
    if (!tile) {
      grainTile = undefined;
      return;
    }
    const pixels = tile.createImageData(64, 64);
    let seed = 73;
    for (let i = 0; i < pixels.data.length; i += 4) {
      seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
      pixels.data.fill(seed >>> 24, i, i + 3);
      pixels.data[i + 3] = 255;
    }
    tile.putImageData(pixels, 0, 0);
  }
  const pattern = ctx.createPattern(grainTile, "repeat");
  if (!pattern) return;
  ctx.save();
  ctx.scale(0.5, 0.35);
  ctx.fillStyle = pattern;
  ctx.globalAlpha = opacity;
  ctx.fillRect(0, 0, w * 2, h / 0.35);
  ctx.restore();
}

function drawSurface(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  part: Part,
  rgb: Metal,
  landscape: boolean,
) {
  const metal = (light: number) => tint(rgb, light);
  const across = (values: Stops) =>
    stops(ctx.createLinearGradient(0, 0, w, 0), values);
  const down = (values: Stops) =>
    stops(ctx.createLinearGradient(0, 0, 0, h), values);
  const fill = (paint: string | CanvasGradient) => {
    ctx.fillStyle = paint;
    ctx.fillRect(0, 0, w, h);
  };

  if (part === "underside") {
    fill(
      down([
        [0, metal(-0.22)],
        [0.25, metal(-0.12)],
        [1, metal(0.08)],
      ]),
    );
    ctx.strokeStyle = metal(-0.33);
    ctx.lineWidth = 0.65;
    ctx.beginPath();
    ctx.roundRect(3, 3, w - 6, h - 6, [3, 3, 10, 10]);
    ctx.stroke();
    for (const x of [24, w - 24]) {
      for (const y of [19, h - 19]) {
        ctx.fillStyle = "#252529";
        ctx.beginPath();
        ctx.arc(x, y, 7.5, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = "#111216";
        ctx.stroke();
      }
    }
    grain(ctx, w, h, 0.04);
    return;
  }

  if (part === "keyboard") {
    fill(
      across([
        [0, metal(-0.16)],
        [0.035, metal(0.22)],
        [0.45, metal(0.12)],
        [0.96, metal(0.04)],
        [1, metal(-0.12)],
      ]),
    );
    const { keyPitch: pitch, trackpadWidth, trackpadHeight } = LAPTOP;
    const wellWidth = pitch * 15;
    const wellHeight = pitch * 6;
    const left = (w - wellWidth) / 2;
    const top = pitch * 0.85;
    const gap = pitch * 0.105;
    ctx.fillStyle = "#101013";
    ctx.beginPath();
    ctx.roundRect(left - 1, top - 1, wellWidth + 2, wellHeight + 2, 5);
    ctx.fill();
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    for (const key of LAPTOP_KEYS) {
      const x = left + key.x * pitch;
      const y = top + key.y * pitch;
      const width = key.width * pitch;
      const height = key.height * pitch;
      ctx.beginPath();
      ctx.roundRect(x + gap / 2, y + gap / 2, width - gap, height - gap, 3);
      ctx.fillStyle = "#222226";
      ctx.fill();
      ctx.lineWidth = 0.5;
      ctx.strokeStyle = "#64646a";
      ctx.stroke();
      ctx.fillStyle = "#dedee0";
      ctx.font =
        key.label.length > 1 || key.y === 0
          ? "4.5px sans-serif"
          : "6px sans-serif";
      ctx.fillText(key.label, x + width / 2, y + height / 2);
    }
    ctx.fillStyle = metal(-0.42);
    for (let y = top + 2; y < top + wellHeight - 2; y += 1.8) {
      for (let x = left * 0.25; x < left * 0.75; x += 1.8) {
        ctx.fillRect(x, y, 0.8, 0.8);
        ctx.fillRect(w - x - 0.8, y, 0.8, 0.8);
      }
    }
    ctx.fillStyle = "#191a1c";
    ctx.fillRect(w * 0.065, 0, w * 0.87, 2.1);
    const palmRest = top + wellHeight;
    ctx.strokeStyle = metal(-0.22);
    ctx.lineWidth = 0.85;
    ctx.beginPath();
    ctx.roundRect(
      (w - trackpadWidth) / 2,
      (palmRest + h - trackpadHeight) / 2,
      trackpadWidth,
      trackpadHeight,
      6,
    );
    ctx.stroke();
    fill(
      down([
        [0, "#08090cc9"],
        [0.055, "#0a0c1066"],
        [0.28, "#14162122"],
        [0.72, "#ffffff00"],
        [0.985, "#ffffff26"],
        [1, "#ffffff85"],
      ]),
    );
    grain(ctx, w, h, 0.035);
    return;
  }
  if (part === "laptop-base") {
    ctx.beginPath();
    ctx.moveTo(w * 0.426, 0);
    ctx.bezierCurveTo(
      w * 0.432,
      h * 0.48,
      w * 0.44,
      h * 0.48,
      w * 0.455,
      h * 0.48,
    );
    ctx.lineTo(w * 0.545, h * 0.48);
    ctx.bezierCurveTo(w * 0.56, h * 0.48, w * 0.568, h * 0.48, w * 0.574, 0);
    ctx.fillStyle = down([
      [0, metal(-0.65)],
      [0.35, metal(-0.32)],
      [0.49, metal(0.48)],
      [1, metal(0)],
    ]);
    ctx.fill();
    ctx.clip();
    grain(ctx, w, h, 0.035);
    return;
  }
  if (part === "upper-band" || part === "lower-band") {
    if (part === "lower-band") {
      ctx.translate(0, h);
      ctx.scale(1, -1);
    }
    ctx.beginPath();
    ctx.moveTo(0, h);
    ctx.bezierCurveTo(
      w * 0.08,
      h * 0.68,
      w * 0.07,
      h * 0.24,
      w * 0.15,
      h * 0.1,
    );
    ctx.bezierCurveTo(w * 0.23, -1, w * 0.77, -1, w * 0.85, h * 0.1);
    ctx.bezierCurveTo(w * 0.93, h * 0.24, w * 0.92, h * 0.68, w, h);
    ctx.closePath();
    ctx.clip();
    fill(
      across([
        [0, "#202124"],
        [0.045, "#47484b"],
        [0.14, "#36383a"],
        [0.5, "#323335"],
        [0.84, "#292a2c"],
        [0.98, "#1c1d1e"],
        [1, "#101112"],
      ]),
    );
    fill(
      down([
        [0, "#0009"],
        [0.23, "#0002"],
        [0.57, "#fff0"],
        [0.84, "#0001"],
        [1, "#000a"],
      ]),
    );
    grain(ctx, w, h, 0.043);
    return;
  }
  if (part === "stand" || part === "foot" || part === "chin") {
    fill(
      across([
        [0, metal(-0.28)],
        [0.025, metal(0.45)],
        [0.08, metal(0.02)],
        [0.76, metal(0.21)],
        [0.98, metal(0.02)],
        [1, metal(-0.32)],
      ]),
    );
    if (part === "stand")
      fill(
        down([
          [0, "#0009"],
          [0.18, "#0004"],
          [0.57, "#0000"],
          [0.83, "#fff3"],
          [1, "#0005"],
        ]),
      );
    if (part === "foot")
      fill(
        down([
          [0, "#fff6"],
          [0.32, "#fff1"],
          [0.6, "#0003"],
          [1, "#0008"],
        ]),
      );
    grain(ctx, w, h, part === "chin" ? 0.025 : 0.04);
    return;
  }

  const { radius, rail } = faces[part];
  function face(inset: number, paint: string | CanvasGradient) {
    const r = Math.max(0, radius - inset);
    const bottom = Math.max(0, 3 - inset);
    ctx.beginPath();
    ctx.roundRect(
      inset,
      inset,
      w - 2 * inset,
      h - 2 * inset,
      part === "device-macbook" ? [r, r, bottom, bottom] : r,
    );
    ctx.fillStyle = paint;
    ctx.fill();
  }

  const reflection = (angle: number, gain: number) =>
    stops(ctx.createConicGradient(angle, w / 2, h / 2), [
      [0, metal(-0.36)],
      [0.075, metal(0.38 * gain)],
      [0.17, metal(-0.26)],
      [0.24, metal(0.76 * gain)],
      [0.28, metal(0.26 * gain)],
      [0.39, metal(-0.47)],
      [0.49, metal(-0.1)],
      [0.56, metal(0.68 * gain)],
      [0.64, metal(0.16 * gain)],
      [0.77, metal(-0.26)],
      [0.84, metal(0.73 * gain)],
      [0.93, metal(0.07)],
      [1, metal(-0.36)],
    ]);
  face(0, reflection(-0.4, 0.65));
  face(rail * 0.16, reflection(-0.62, 1));
  face(rail * 0.48, reflection(-0.87, 0.78));
  face(rail * 0.78, reflection(-1.13, 0.55));
  if (part === "device-iphone" || part === "device-pixel") {
    ctx.fillStyle = metal(-0.43);
    for (const fraction of [0.14, 0.86]) {
      if (landscape) {
        ctx.fillRect(w * fraction, 0, 0.85, rail);
        ctx.fillRect(w * fraction, h - rail, 0.85, rail);
      } else {
        ctx.fillRect(0, h * fraction, rail, 0.85);
        ctx.fillRect(w - rail, h * fraction, rail, 0.85);
      }
    }
  }
  face(rail, "#070809");
  const glass =
    part === "device-imac"
      ? across([
          [0, "#c6c5c3"],
          [0.28, "#dedddb"],
          [1, "#d2d1cf"],
        ])
      : stops(ctx.createLinearGradient(0, 0, w, h), [
          [0, "#222427"],
          [0.19, "#101115"],
          [0.48, "#08090a"],
          [0.83, "#0d0e10"],
          [1, "#191a1c"],
        ]);
  face(rail + 0.55, glass);
  if (part === "device-iphone") {
    ctx.save();
    ctx.translate(
      landscape ? rail + 1.4 : w / 2,
      landscape ? h / 2 : rail + 1.4,
    );
    if (landscape) ctx.rotate(-Math.PI / 2);
    ctx.fillStyle = "#030405";
    ctx.beginPath();
    ctx.roundRect(-11, -0.55, 22, 1.1, 0.55);
    ctx.fill();
    ctx.fillStyle = "#343639";
    for (let x = -10; x <= 10; x += 1.2) ctx.fillRect(x, -0.3, 0.35, 0.6);
    ctx.restore();
  }
  if (part === "device-macbook") {
    ctx.fillStyle = across([
      [0, "#141517"],
      [0.08, "#333538"],
      [0.42, "#242529"],
      [0.9, "#18191b"],
      [1, "#353639"],
    ]);
    ctx.fillRect(w * 0.065, h - 3, w * 0.87, 2.4);
  }
}

export function HardwareSurface({
  part,
  rgb,
  landscape = false,
}: {
  part: Part;
  rgb: Metal;
  landscape?: boolean;
}) {
  const ref = useRef<HTMLCanvasElement>(null);
  useLayoutEffect(() => {
    const canvas = ref.current;
    if (!canvas) return;
    const paint = () => {
      const w = canvas.clientWidth,
        h = canvas.clientHeight;
      if (!w || !h) return;
      canvas.width = w * 4;
      canvas.height = h * 4;
      const ctx = canvas.getContext("2d");
      if (!ctx) return;
      ctx.scale(4, 4);
      drawSurface(ctx, w, h, part, rgb, landscape);
    };
    paint();
    const observer = new ResizeObserver((entries) => {
      const { width, height } = entries[0].contentRect;
      if (
        width &&
        height &&
        (canvas.width !== canvas.clientWidth * 4 ||
          canvas.height !== canvas.clientHeight * 4)
      )
        paint();
    });
    observer.observe(canvas);
    return () => observer.disconnect();
  }, [part, rgb, landscape]);
  return (
    <canvas
      ref={ref}
      inert
      className="pointer-events-none absolute inset-0 h-full w-full rounded-[inherit]"
    />
  );
}
