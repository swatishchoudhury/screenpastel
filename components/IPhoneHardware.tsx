import type { FinishStyle } from "../lib/deviceFinishStyles";
import { IPHONE } from "../lib/iphoneGeometry";
import { HardwareSurface } from "./HardwareSurface";

// Centers are measured from the earpiece end, independent of orientation.
const powerSide = [
  { center: 155, width: 49, recessed: false },
  { center: 317, width: 50, recessed: true },
];
const volumeSide = [
  { center: 96, width: 18, recessed: false },
  { center: 136, width: 30, recessed: false },
  { center: 175, width: 30, recessed: false },
];

export function IPhoneRail({
  finish,
  volume = false,
}: {
  finish: FinishStyle;
  volume?: boolean;
}) {
  return (
    <span
      className="absolute left-0 top-0 h-full"
      style={{
        width: IPHONE.height - 2 * IPHONE.radius,
        transformStyle: "preserve-3d",
      }}
    >
      <HardwareSurface part="iphone-rail" rgb={finish.edgeRgb} />
      {volume && (
        <span
          className="absolute rounded-full"
          style={{
            right: 293 - IPHONE.radius,
            width: 59,
            top: 6.5,
            height: 7,
            boxShadow: "inset 0 0 0.6px #000a, 0 0.35px 0.4px #fff5",
            background:
              "radial-gradient(circle at calc(100% - 4px) 50%, #0a0a0b 1px, #fff6 1.4px, #0004 1.8px, transparent 2.1px)",
          }}
        />
      )}
      {(volume ? volumeSide : powerSide).map(({ center, width, recessed }) => (
        <span
          key={center}
          className="absolute rounded-full"
          style={{
            // The outline runs clockwise, reversing the volume rail.
            [volume ? "right" : "left"]: center - IPHONE.radius - width / 2,
            width,
            top: 6,
            height: 8,
            background: "#080509cc",
            boxShadow: "0 0.6px 0.6px #fff5, 0 -0.5px 0.7px #000c",
            transformStyle: "preserve-3d",
          }}
        >
          {!recessed &&
            [false, true].map((front) => (
              <span
                key={String(front)}
                className="absolute"
                style={{
                  insetInline: 2.5,
                  height: 1.9,
                  top: front ? undefined : 0,
                  bottom: front ? 0 : undefined,
                  transformOrigin: front ? "bottom" : "top",
                  transform: `rotateX(${front ? -90 : 90}deg)`,
                  background: `linear-gradient(90deg, #0007, #fff6 4%, #fff1 9%, #0003 80%, #fff6 96%, #0007), ${finish.buttonBg}`,
                }}
              />
            ))}
          <span
            className="absolute rounded-full"
            style={{
              inset: recessed ? 0.85 : 0,
              transform: recessed ? undefined : "translateZ(1.9px)",
              background: recessed
                ? `linear-gradient(#000a, #0007), ${finish.buttonBg}`
                : `linear-gradient(115deg, #fff2, #0003 75%), ${finish.buttonBg}`,
              boxShadow: recessed
                ? "inset 0 1px 1.2px #000b, inset 0 -0.4px 0.4px #fff3"
                : "inset 0 0.5px 0.7px #fff5, inset 0 -0.8px 0.8px #0009",
            }}
          />
        </span>
      ))}
    </span>
  );
}

export function IPhoneCamera({ landscape }: { landscape: boolean }) {
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute z-20 rounded-full bg-black"
      style={{
        width: 48,
        height: 19,
        left: landscape ? 6 : "50%",
        top: landscape ? "50%" : 6,
        transform: landscape
          ? "translate(-50%, -50%) translateX(9.5px) rotate(-90deg)"
          : "translateX(-50%)",
      }}
    >
      <span
        className="absolute rounded-full"
        style={{
          width: 8,
          height: 8,
          right: 6,
          top: 5.5,
          background: [
            "radial-gradient(circle at 40% 38%, #839bd0, #35538b 6%, transparent 15%)",
            "radial-gradient(circle at 60% 61%, #43327b, transparent 22%)",
            "radial-gradient(circle, #101b35 12%, #0a0b1c 35%, #040408 46%, #101117 65%, #06060a 72%)",
          ].join(","),
        }}
      />
    </div>
  );
}
