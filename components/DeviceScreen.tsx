import { type PointerEvent, useRef } from "react";
import type { ScreenFraming } from "../lib/types";

interface Props {
  src: string;
  framing: ScreenFraming;
  dimmed: boolean;
  flipX: boolean;
  flipY: boolean;
  onMove?: (x: number, y: number) => void;
  onEnd?: () => void;
}

export function DeviceScreen({
  src,
  framing,
  dimmed,
  flipX,
  flipY,
  onMove,
  onEnd,
}: Props) {
  const drag = useRef<{
    id: number;
    startX: number;
    startY: number;
    x: number;
    y: number;
    overflowX: number;
    overflowY: number;
  } | null>(null);

  const fill = framing.fit === "fill";
  const zoom = fill ? (framing.zoom ?? 100) / 100 : 1;
  const canPan = fill && !!onMove;
  function start(e: PointerEvent<HTMLDivElement>) {
    if (!canPan || !e.isPrimary || e.button !== 0) return;
    const screen = e.currentTarget;
    const image = screen.querySelector("img");
    if (!image?.naturalWidth) return;
    const w = screen.clientWidth,
      h = screen.clientHeight;
    const fill =
      zoom * Math.max(w / image.naturalWidth, h / image.naturalHeight);
    const overflowX = image.naturalWidth * fill - w;
    const overflowY = image.naturalHeight * fill - h;
    if (Math.max(overflowX, overflowY) < 0.5) return;
    e.preventDefault();
    e.stopPropagation();
    screen.setPointerCapture(e.pointerId);
    drag.current = {
      id: e.pointerId,
      startX: e.nativeEvent.offsetX,
      startY: e.nativeEvent.offsetY,
      x: framing.x,
      y: framing.y,
      overflowX,
      overflowY,
    };
  }
  function move(e: PointerEvent<HTMLDivElement>) {
    const d = drag.current;
    if (!d || d.id !== e.pointerId) return;
    const dx = e.nativeEvent.offsetX - d.startX,
      dy = e.nativeEvent.offsetY - d.startY;
    const clamp = (v: number) => Math.max(0, Math.min(100, v));
    const x =
      d.overflowX > 0.5
        ? clamp(d.x - ((flipX ? -1 : 1) * 100 * dx) / d.overflowX)
        : d.x;
    const y =
      d.overflowY > 0.5
        ? clamp(d.y - ((flipY ? -1 : 1) * 100 * dy) / d.overflowY)
        : d.y;
    onMove?.(x, y);
  }
  function end(e: PointerEvent<HTMLDivElement>) {
    if (drag.current?.id !== e.pointerId) return;
    drag.current = null;
    onEnd?.();
  }
  return (
    <div
      className="relative w-full h-full overflow-hidden"
      style={{ cursor: canPan ? "grab" : undefined }}
      onPointerDown={start}
      onPointerMove={move}
      onLostPointerCapture={end}
      onPointerUp={end}
      onPointerCancel={end}
    >
      <div
        className="absolute inset-0 pointer-events-none"
        style={{ transform: `scale(${flipX ? -1 : 1}, ${flipY ? -1 : 1})` }}
      >
        {/* biome-ignore lint/performance/noImgElement: Pan and export need the original local image. */}
        <img
          src={src}
          draggable={false}
          alt="Screenshot"
          className="absolute block max-w-none"
          style={{
            width: `${zoom * 100}%`,
            height: `${zoom * 100}%`,
            left: `${(1 - zoom) * framing.x}%`,
            top: `${(1 - zoom) * framing.y}%`,
            objectFit:
              framing.fit === "fill"
                ? "cover"
                : framing.fit === "stretch"
                  ? "fill"
                  : "contain",
            objectPosition: fill ? `${framing.x}% ${framing.y}%` : "center",
            filter: dimmed ? "brightness(.8)" : undefined,
          }}
        />
      </div>
    </div>
  );
}
