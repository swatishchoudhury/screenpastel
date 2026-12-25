import { useLayoutEffect, useMemo, useRef, useState } from "react";
import type { FinishStyle } from "../lib/deviceFinishStyles";

type Side = "right" | "bottom" | "left" | "top";
type Point = { x: number; y: number; normal: number; side?: Side };
type Props = {
  hollow?: boolean;
  satin?: boolean;
  rails?: Partial<Record<Side, React.ReactNode>>;
  depth: number;
  radius: number;
  bottomRadius?: number;
  rgb: FinishStyle["edgeRgb"];
  pitch: number;
  yaw: number;
  roll: number;
};

function outline(
  w: number,
  h: number,
  radius: number,
  bottomRadius: number,
  satin: boolean,
) {
  const points: Point[] = [];
  const top = Math.min(radius, h / 2, w / 2);
  const bottom = Math.min(bottomRadius, h / 2, w / 2);
  const corners = [
    [w - top, top, top, -90, "right"],
    [w - bottom, h - bottom, bottom, 0, "bottom"],
    [bottom, h - bottom, bottom, 90, "left"],
    [top, top, top, 180, "top"],
  ] as const;
  for (const [cx, cy, r, from, side] of corners) {
    const segments = Math.max(1, Math.ceil(r / (satin ? 1.5 : 4)));
    for (let i = 0; i <= segments; i++) {
      const angle = ((from + (90 * i) / segments) * Math.PI) / 180;
      points.push({
        x: cx + r * Math.cos(angle),
        y: cy + r * Math.sin(angle),
        normal: angle,
        side: i === segments ? side : undefined,
      });
    }
  }
  return points.flatMap((start, i) => {
    const end = points[(i + 1) % points.length];
    const dx = end.x - start.x,
      dy = end.y - start.y;
    const length = Math.hypot(dx, dy);
    return length < 0.01
      ? []
      : [
          {
            start,
            end,
            length,
            angle: Math.atan2(dy, dx),
            nx: dy / length,
            ny: -dx / length,
          },
        ];
  });
}

export function ShellDepth({
  hollow = false,
  satin = false,
  rails,
  depth,
  radius,
  bottomRadius = radius,
  rgb,
  pitch,
  yaw,
  roll,
}: Props) {
  const ref = useRef<HTMLDivElement>(null);
  const [size, setSize] = useState({ width: 0, height: 0 });
  useLayoutEffect(() => {
    const node = ref.current;
    if (!node) return;
    const measure = () => {
      const width = node.offsetWidth,
        height = node.offsetHeight;
      setSize((prev) =>
        prev.width === width && prev.height === height
          ? prev
          : { width, height },
      );
    };
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(node);
    return () => observer.disconnect();
  }, []);
  const sides = useMemo(
    () => outline(size.width, size.height, radius, bottomRadius, satin),
    [size, radius, bottomRadius, satin],
  );
  const radians = Math.PI / 180;
  const rx = pitch * radians,
    ry = yaw * radians,
    rz = roll * radians;
  function lighting(nx: number, ny: number) {
    const x = nx * Math.cos(rz) - ny * Math.sin(rz);
    const y = nx * Math.sin(rz) + ny * Math.cos(rz);
    const facing = -x * Math.sin(ry) * Math.cos(rx) + y * Math.sin(rx);
    return (
      -0.38 * x * Math.cos(ry) -
      0.6 * (y * Math.cos(rx) + x * Math.sin(ry) * Math.sin(rx)) +
      0.5 * facing
    );
  }

  // Shade the *shared* normals of the round profile. Interpolate between them
  // so the light continues around the bend, including the join to a flat rail.
  function satinColor({ normal }: Point) {
    const light = lighting(Math.cos(normal), Math.sin(normal));
    const bend = Math.sin(2 * normal) ** 2;
    const glint = bend * (18 + 72 * Math.max(0, light));
    const channels = rgb.map((c) =>
      Math.round(c * (0.51 + 0.26 * light) + glint),
    );
    return `rgb(${channels.join(" ")})`;
  }
  const bevel =
    "linear-gradient(180deg, #0008, #fff2 5%, #0002 13%, transparent 35%, #ffffff09 74%, #0005 91%, #ffffff26 98%, #0005)";
  return (
    <div
      ref={ref}
      aria-hidden="true"
      className="absolute inset-0 pointer-events-none"
      style={{ transformStyle: "preserve-3d" }}
    >
      {!hollow && (
        <i
          className="absolute inset-0"
          style={{
            borderRadius: `${radius}px ${radius}px ${bottomRadius}px ${bottomRadius}px`,
            background: `rgb(${rgb.join(" ")})`,
            transform: `translateZ(${-depth}px)`,
          }}
        />
      )}
      {sides.map(({ start, end, length, angle, nx, ny }) => {
        const light = lighting(nx, ny);
        const tone = (highlight: number) =>
          "rgb(" +
          rgb
            .map((c) =>
              Math.min(
                255,
                Math.max(
                  0,
                  Math.round(
                    c * (0.64 + 0.35 * light) +
                      highlight * (0.75 + 0.25 * light),
                  ),
                ),
              ),
            )
            .join(" ") +
          ")";
        const hardware = start.side && rails?.[start.side];
        return (
          <i
            key={`${start.x},${start.y}`}
            className="absolute left-0 top-0"
            style={{
              width: length + (rails || hollow ? 0.8 : 0.18),
              height: depth,
              transformStyle: hardware ? "preserve-3d" : undefined,
              transformOrigin: "0 0",
              transform: `translate3d(${start.x}px,${start.y}px,${-depth}px) rotateZ(${angle}rad) rotateX(90deg)`,
              background: satin
                ? `${bevel}, linear-gradient(90deg, ${satinColor(start)}, ${satinColor(end)} ${length}px)`
                : `linear-gradient(180deg, ${tone(-8)}, ${tone(12)} 14%, ${tone(3)} 70%, ${tone(35)} 96%, ${tone(-6)})`,
            }}
          >
            {hardware}
          </i>
        );
      })}
    </div>
  );
}
