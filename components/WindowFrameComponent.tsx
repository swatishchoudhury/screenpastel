import { Globe, Minus, Square, X } from "lucide-react";
import type React from "react";
import { useId } from "react";
import { FINISH_STYLES } from "../lib/deviceFinishStyles";
import { IPHONE } from "../lib/iphoneGeometry";
import { LAPTOP, type LaptopView } from "../lib/laptopGeometry";
import type {
  DeviceFinish,
  DeviceOrientation,
  EditorState,
} from "../lib/types";
import { HardwareSurface } from "./HardwareSurface";
import { IPhoneCamera, IPhoneRail } from "./IPhoneHardware";
import { ShellDepth } from "./ShellDepth";

function LaptopPorts({ side }: { side: "left" | "right" }) {
  const left = side === "left";
  const socket =
    "w-[4px] rounded-full bg-[#15161a] shadow-[inset_1px_0_1px_#000,0.5px_0_0.5px_#ffffffab]";
  return (
    <div
      className="absolute top-[23px] flex flex-col items-center gap-[9px] pointer-events-none"
      style={{
        width: LAPTOP.baseThickness,
        left: left ? -0.1 : LAPTOP.width + 0.1,
        transformOrigin: "left",
        transform: "rotateY(90deg)",
      }}
    >
      {left ? (
        <>
          <i className={`${socket} h-[12px]`} />
          <i className={`${socket} h-[12px]`} />
          <i className={`${socket} h-[4px]`} />
        </>
      ) : (
        <>
          <i className="w-[4.5px] h-[15px] rounded-[1.5px] bg-[#15161a] shadow-[inset_1px_0_1px_#000,0.5px_0_0.5px_#ffffffab]" />
          <i className={`${socket} h-[12px]`} />
          <i className="w-[3.5px] h-[20px] rounded-[1px] bg-[#15161a] shadow-[inset_1px_0_1px_#000,0.5px_0_0.5px_#ffffffab]" />
        </>
      )}
    </div>
  );
}

function ChargingEdge({ device }: { device: string }) {
  const hole =
    "rounded-full bg-[#15161a] shadow-[inset_0_0.5px_0.5px_#000,0_0.5px_0.5px_#ffffff66]";
  const speakers =
    device === "device-pixel" ? (
      <span className={`${hole} h-[2.5px] w-[14px]`} />
    ) : (
      <span
        className={device === "device-ipad" ? "w-[25px]" : "w-[19.5px]"}
        style={{
          height: 2.5,
          background:
            "radial-gradient(circle at 1.25px 1.25px, #111216 1px, transparent 1.4px) 0 0 / 5.5px 5.5px",
          filter: "drop-shadow(0 .5px .3px #fff5)",
        }}
      />
    );
  return (
    <span className="absolute inset-0 flex items-center justify-center gap-[10px]">
      {speakers}
      <span
        className={`${hole} grid place-items-center h-[4.5px] w-[14px] ring-[0.6px] ring-white/20`}
      >
        <span className="w-2 h-px bg-white/30" />
      </span>
      {speakers}
    </span>
  );
}

export const WINDOW_INSET = 7;

const WindowFrameComponent = ({
  type,
  children,
  darkMode,
  borderRadius = 12,
  borderWidth = 0,
  borderColor = "#ffffff",
  address,
  deviceFinish = "graphite",
  deviceOrientation = "portrait",
  watchBand = "open",
  reflectionStrength = 35,
  reflectionAngle = 120,
  reflectionPosition = 32,
  rotateX = 0,
  rotateY = 0,
  rotateZ = 0,
  laptopView,
  transparentImage,
}: {
  type: string;
  children: React.ReactNode;
  darkMode: boolean;
  borderRadius?: number;
  borderWidth?: number;
  borderColor?: string;
  address: string;
  deviceFinish?: DeviceFinish;
  deviceOrientation?: DeviceOrientation;
  watchBand?: EditorState["watchBand"];
  reflectionStrength?: number;
  reflectionAngle?: number;
  reflectionPosition?: number;
  rotateX?: number;
  rotateY?: number;
  rotateZ?: number;
  laptopView?: LaptopView & { pose: string };
  transparentImage?: { width: number; height: number };
}) => {
  const borderFilterId = useId();
  const renderTitleBar = () => {
    const unified = type === "macos-unified";
    return (
      <div
        aria-hidden="true"
        className={`flex items-center gap-3 overflow-hidden ${type === "browser" ? "h-10" : "h-8"} ${darkMode ? "text-neutral-200" : "text-neutral-700"}`}
        style={{
          contain: "inline-size",
          paddingInline: `min(35%, ${Math.max(8, borderRadius - 12)}px)`,
        }}
      >
        {type === "windows" ? (
          <div className="ml-auto flex items-center gap-6 pr-1">
            <Minus className="size-3.5" />
            <Square className="size-2.5" />
            <X className="size-3.5" />
          </div>
        ) : (
          <div
            className={`flex shrink-0 gap-1.5 ${unified ? "*:bg-current opacity-40" : ""}`}
          >
            <span className="size-2.5 rounded-full bg-[#ff6059]" />
            <span className="size-2.5 rounded-full bg-[#ffbd44]" />
            <span className="size-2.5 rounded-full bg-[#28c840]" />
          </div>
        )}
        {type === "browser" && (
          <div
            className={`flex min-w-0 flex-1 items-center justify-center gap-1.5 rounded-lg px-3 py-1 text-xs ${darkMode ? "bg-white/10" : "bg-black/5"}`}
          >
            <Globe className="size-3 shrink-0 opacity-60" />
            <span className="truncate">{address}</span>
          </div>
        )}
      </div>
    );
  };

  const renderDeviceFrame = () => {
    const finish = FINISH_STYLES[deviceFinish] ?? FINISH_STYLES.graphite;
    const isLandscape = deviceOrientation === "landscape";
    const screenPitch = rotateX + (laptopView?.lidRotation ?? 0);
    const frontFaceStyle: React.CSSProperties = {
      background: finish.shellBg,
      borderColor: finish.borderColor,
      boxShadow: finish.insetShadow,
      transform: "translateZ(0)",
      transformStyle: "flat",
      backfaceVisibility: "hidden",
      isolation: "isolate",
    };
    const sideButton = (offset: number, width: number, reverse = false) => (
      <span
        className="absolute top-1/2 rounded-full bg-black/50 shadow-[0_0_1px_#0009]"
        style={{
          [reverse ? "right" : "left"]: offset,
          width,
          height: "40%",
          transform: "translateY(-50%)",
          transformStyle: "preserve-3d",
        }}
      >
        <span
          className="absolute inset-x-px top-0 h-[1.5px] origin-top bg-black/60"
          style={{ transform: "rotateX(90deg)" }}
        />
        <span
          className="absolute inset-x-px bottom-0 h-[1.5px] origin-bottom"
          style={{ transform: "rotateX(-90deg)", background: finish.buttonBg }}
        />
        <span
          className="absolute inset-0 rounded-full"
          style={{
            background: `linear-gradient(#0005, #fff3 34%, transparent 65%, #0005), ${finish.buttonBg}`,
            boxShadow: "inset 0 0 1px #0009, inset 0 -1px 1px #fff6",
            transform: "translateZ(1.5px)",
          }}
        />
      </span>
    );
    const deviceRails = () => {
      if (type === "device-watch") return { right: sideButton(66, 22) };
      if (
        type !== "device-iphone" &&
        type !== "device-pixel" &&
        type !== "device-ipad"
      )
        return;
      const top = type === "device-ipad" && sideButton(13, 22, true);
      const right =
        type === "device-iphone" ? (
          <IPhoneRail finish={finish} />
        ) : type === "device-pixel" ? (
          <>
            {sideButton(80, 22)}
            {sideButton(132, 33)}
          </>
        ) : (
          <>
            {sideButton(32, 18)}
            {sideButton(62, 18)}
          </>
        );
      const bottom = <ChargingEdge device={type} />;
      const left = type === "device-iphone" && (
        <IPhoneRail finish={finish} volume />
      );
      return isLandscape
        ? { top: right, right: bottom, bottom: left, left: top }
        : { top, right, bottom, left };
    };
    const shellDepth = (
      depth: number,
      radius: number,
      bottomRadius = radius,
      pitch = rotateX,
    ) => (
      <ShellDepth
        rails={deviceRails()}
        satin={type === "device-iphone"}
        depth={depth}
        radius={radius}
        bottomRadius={bottomRadius}
        rgb={finish.edgeRgb}
        pitch={pitch}
        yaw={rotateY}
        roll={rotateZ}
      />
    );
    const glareAngle = reflectionAngle + rotateY * 0.55 - screenPitch * 0.3;
    const glint = Math.max(
      8,
      Math.min(88, reflectionPosition + screenPitch * 0.22 + rotateY * 0.18),
    );
    const glareRad = (glareAngle * Math.PI) / 180;
    const bloomX = Math.round(50 - Math.sin(glareRad) * 42);
    const bloomY = Math.round(50 + Math.cos(glareRad) * 42);
    const screenGlare =
      reflectionStrength > 0 ? (
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 z-10"
          style={{
            opacity: reflectionStrength / 100,
            mixBlendMode: "screen",
            background: [
              `radial-gradient(ellipse 85% 55% at ${bloomX}% ${bloomY}%, rgba(255, 255, 255, 0.22), transparent 65%)`,
              `linear-gradient(${glareAngle}deg, rgba(255, 255, 255, 0.38) 0%, rgba(235, 244, 255, 0.2) ${Math.max(0, glint - 6)}%, rgba(255, 255, 255, 0.3) ${glint}%, rgba(255, 255, 255, 0.03) ${glint + 1.5}%, transparent ${Math.min(100, glint + 24)}%)`,
            ].join(", "),
          }}
        />
      ) : null;
    const lensStyle = {
      background:
        "radial-gradient(ellipse at 35% 27%, #9facbd 0%, #486278 9%, transparent 23%), radial-gradient(circle at 58% 62%, #20314b 0%, #0a131e 37%, #030407 65%, #252930 81%, #090a0b 100%)",
    };

    if (type === "device-iphone") {
      const { width, height, depth, radius, inset } = IPHONE;
      return (
        <div
          className="relative"
          style={{
            width: isLandscape ? height : width,
            height: isLandscape ? width : height,
            transformStyle: "preserve-3d",
          }}
        >
          {shellDepth(depth, radius)}
          <div
            className="absolute inset-0"
            style={{
              ...frontFaceStyle,
              borderRadius: radius,
              background: "#09080a",
            }}
          >
            <HardwareSurface
              part={type}
              rgb={finish.edgeRgb}
              landscape={isLandscape}
            />
            <div
              className="absolute overflow-hidden bg-[#08090b] flex items-center justify-center"
              style={{ inset, borderRadius: radius - inset }}
            >
              {children}
              {screenGlare}
              <IPhoneCamera landscape={isLandscape} />
            </div>
          </div>
        </div>
      );
    }

    if (type === "device-pixel") {
      return (
        <div
          className={`relative ${
            isLandscape ? "w-[469px] h-[220px]" : "w-[220px] h-[469px]"
          }`}
          style={{ transformStyle: "preserve-3d" }}
        >
          {shellDepth(21, 32)}
          <div
            className="absolute inset-0 rounded-[32px] border"
            style={frontFaceStyle}
          >
            <HardwareSurface
              part={type}
              rgb={finish.edgeRgb}
              landscape={isLandscape}
            />
            <div className="absolute inset-[7px] rounded-[24px] overflow-hidden bg-[#08090b] flex items-center justify-center">
              {children}
              {screenGlare}
              <span
                aria-hidden="true"
                style={lensStyle}
                className={`pointer-events-none absolute z-20 size-[5.5px] rounded-full bg-black ring-1 ring-black/90 ${
                  isLandscape
                    ? "left-[6px] top-1/2 -translate-y-1/2"
                    : "top-[6px] left-1/2 -translate-x-1/2"
                }`}
              />
            </div>
          </div>
        </div>
      );
    }

    if (type === "device-ipad") {
      return (
        <div
          className={`relative ${
            isLandscape ? "w-[365px] h-[280px]" : "w-[280px] h-[365px]"
          }`}
          style={{ transformStyle: "preserve-3d" }}
        >
          {shellDepth(9, 26)}

          <div
            className="absolute inset-0 rounded-[26px] border"
            style={frontFaceStyle}
          >
            <HardwareSurface part={type} rgb={finish.edgeRgb} />
            <span
              aria-hidden="true"
              style={lensStyle}
              className={`pointer-events-none absolute size-[3.5px] rounded-full ${isLandscape ? "left-[4px] top-1/2 -translate-y-1/2" : "top-[4px] left-1/2 -translate-x-1/2"}`}
            />
            <div className="absolute inset-[11px] rounded-[15px] overflow-hidden bg-[#08090b] flex items-center justify-center">
              {children}
              {screenGlare}
            </div>
          </div>
        </div>
      );
    }

    if (type === "device-watch") {
      const closed = watchBand === "closed";
      const band = (lower: boolean) => {
        const part = lower ? "lower-band" : "upper-band";
        return (
          <div
            aria-hidden="true"
            className="relative w-[116px]"
            style={{
              height: lower ? 362 : 278,
              transform: "translateZ(-8px)",
              transformStyle: "preserve-3d",
            }}
          >
            <div
              className="absolute inset-x-[11px] inset-y-[2px]"
              style={{ transformStyle: "preserve-3d" }}
            >
              <ShellDepth
                hollow
                depth={11}
                radius={lower ? 0 : 47}
                bottomRadius={lower ? 47 : 0}
                pitch={rotateX}
                yaw={rotateY}
                roll={rotateZ}
                rgb={[45, 46, 49]}
              />
            </div>
            <div
              className="absolute inset-0 brightness-75"
              style={{ transform: "translateZ(-11px)" }}
            >
              <HardwareSurface part={part} rgb={finish.edgeRgb} />
            </div>
            <HardwareSurface part={part} rgb={finish.edgeRgb} />
          </div>
        );
      };
      return (
        <div
          className="relative inline-flex flex-col items-center justify-center"
          style={{
            transformStyle: "preserve-3d",
            height: closed ? 350 : undefined,
          }}
        >
          {closed ? (
            <div
              aria-hidden="true"
              className="absolute h-[350px] w-[220px]"
              style={{
                transformStyle: "preserve-3d",
                transform: "translate3d(47px,0,-118px) rotateY(90deg)",
              }}
            >
              {[0, 11].map((inset) => (
                <div
                  key={inset}
                  className="absolute"
                  style={{ inset, transformStyle: "preserve-3d" }}
                >
                  <ShellDepth
                    hollow
                    depth={94}
                    radius={78 - inset}
                    pitch={rotateX}
                    yaw={rotateY + 90}
                    roll={rotateZ}
                    rgb={inset ? [30, 31, 33] : [52, 53, 56]}
                  />
                </div>
              ))}
              {[0, -94].map((z) => (
                <div
                  key={z}
                  className="absolute inset-0 rounded-[78px] border-[11px] border-[#343538]"
                  style={{
                    transform: `translateZ(${z}px)`,
                    boxShadow: "inset 0 0 0 1px #191a1c, 0 0 0 0.5px #17181b",
                  }}
                />
              ))}
            </div>
          ) : (
            band(false)
          )}
          <div
            className="relative w-[176px] h-[207px] -my-1.5 z-10"
            style={{ transformStyle: "preserve-3d" }}
          >
            {shellDepth(27, 42)}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute left-[-0.1px] top-1/2 flex flex-col items-center gap-[5px]"
              style={{
                width: 27,
                transform:
                  "translate(-50%, -50%) translateZ(-13.5px) rotateY(90deg)",
              }}
            >
              <i className="w-[3px] h-[14px] rounded-full bg-[#15161a] shadow-[inset_0_0.5px_0.5px_#000,0_0.5px_0.5px_#ffffff66]" />
              <i className="w-[3px] h-[14px] rounded-full bg-[#15161a] shadow-[inset_0_0.5px_0.5px_#000,0_0.5px_0.5px_#ffffff66]" />
            </div>
            <div
              className="absolute inset-0 rounded-[42px] border"
              style={frontFaceStyle}
            >
              <HardwareSurface part={type} rgb={finish.edgeRgb} />
              <div className="absolute inset-[9px] rounded-[32px] overflow-hidden bg-[#08090b] flex items-center justify-center">
                {children}
                {screenGlare}
              </div>
            </div>
            <span
              aria-hidden="true"
              className="absolute -right-[6px] top-[25%] w-[8px] h-[26px] rounded-r-[3px]"
              style={{
                background: `repeating-linear-gradient(0deg, #0006 0 .7px, #fff3 1px, transparent 1.8px), linear-gradient(90deg, #0007, #fff3 50%, #0003), ${finish.buttonBg}`,
                boxShadow: "inset -1px 0 1px #0006",
                transform: "translateZ(-11px) rotateY(45deg)",
              }}
            />
          </div>
          {!closed && band(true)}
        </div>
      );
    }

    if (type === "device-imac") {
      const standStyle: React.CSSProperties = {
        background: finish.baseBg,
        boxShadow: "inset 0 1px 0 rgb(255 255 255 / 0.3)",
      };
      return (
        <div
          className="relative inline-flex flex-col items-center w-[480px]"
          style={{ transformStyle: "preserve-3d" }}
        >
          <div
            className="relative w-full h-[313px]"
            style={{ transformStyle: "preserve-3d" }}
          >
            {shellDepth(9, 18)}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute left-[-0.1px] bottom-[22px] flex items-center justify-center"
              style={{
                width: 9,
                transform: "translateX(-50%) translateZ(-4.5px) rotateY(90deg)",
              }}
            >
              <i className="size-[3.5px] rounded-full bg-[#15161a] ring-[0.5px] ring-white/20 shadow-[inset_0_0.5px_0.5px_#000]" />
            </div>
            <div
              className="absolute inset-0 rounded-[18px] border"
              style={frontFaceStyle}
            >
              <HardwareSurface part={type} rgb={finish.edgeRgb} />
              <div className="absolute inset-x-[9px] top-[9px] bottom-[43px] rounded-[8px] overflow-hidden bg-[#08090b] flex items-center justify-center">
                {children}
                {screenGlare}
              </div>
              <span
                aria-hidden="true"
                style={lensStyle}
                className="pointer-events-none absolute top-[3px] left-1/2 -translate-x-1/2 size-[3.5px] rounded-full"
              />
              <div
                aria-hidden="true"
                className="absolute inset-x-0 bottom-0 h-9 rounded-b-[17px] overflow-hidden border-t border-black/10"
                style={{ background: finish.chinBg }}
              >
                <HardwareSurface part="chin" rgb={finish.edgeRgb} />
              </div>
            </div>
          </div>
          <div
            aria-hidden="true"
            className="relative w-[74px] h-11 rounded-[2px]"
            style={{
              ...standStyle,
              transformStyle: "preserve-3d",
              transformOrigin: "top",
              transform: "translateZ(-6px) rotateX(-12deg)",
            }}
          >
            {shellDepth(5, 2)}
            <HardwareSurface part="stand" rgb={finish.edgeRgb} />
          </div>
          <div
            aria-hidden="true"
            className="relative w-[124px] h-2 rounded-full"
            style={{
              ...standStyle,
              transformStyle: "preserve-3d",
              transform: "translateZ(32px)",
            }}
          >
            {shellDepth(65, 4)}
            <HardwareSurface part="foot" rgb={finish.edgeRgb} />
          </div>
        </div>
      );
    }

    if (type !== "device-macbook" || !laptopView) return null;
    const { lidHeight, lidThickness, deckDepth, baseThickness, width } = LAPTOP;
    const { deck, deckRotation, lidRotation, showLip } = laptopView;
    // Separate transforms prevent WebKit from flattening the hinge.
    const hingeY = (lidHeight - baseThickness) / 2;
    const hingePose = (degrees: number) =>
      `translateY(${-hingeY}px) ${laptopView.pose} translateY(${hingeY}px) rotateX(${degrees}deg)`;

    return (
      <div
        className="relative inline-flex flex-col items-center"
        style={{ width, transformStyle: "preserve-3d" }}
      >
        <div
          className="relative w-full"
          style={{
            height: lidHeight,
            transformOrigin: "bottom",
            transform: hingePose(lidRotation),
            transformStyle: "preserve-3d",
          }}
        >
          {shellDepth(lidThickness, 16, 4, screenPitch)}
          <div
            className="absolute inset-0 rounded-t-2xl rounded-b-[4px] border"
            style={frontFaceStyle}
          >
            <HardwareSurface part={type} rgb={finish.edgeRgb} />
            <span
              aria-hidden="true"
              style={lensStyle}
              className="pointer-events-none absolute top-[3px] left-1/2 -translate-x-1/2 size-[3.5px] rounded-full"
            />
            <div className="absolute inset-x-[9px] top-[10px] aspect-[16/10] rounded-[4px] overflow-hidden bg-[#08090b] flex items-center justify-center">
              {children}
              {screenGlare}
            </div>
          </div>
        </div>
        <div
          aria-hidden="true"
          className="relative w-full"
          style={{ height: baseThickness, transformStyle: "preserve-3d" }}
        >
          <div
            className="absolute left-0 top-0 w-full"
            style={{
              height: deckDepth,
              transformOrigin: "top",
              transform: hingePose(deckRotation),
              transformStyle: "preserve-3d",
            }}
          >
            {shellDepth(baseThickness, 4, 12)}
            <LaptopPorts side="left" />
            <LaptopPorts side="right" />
            {deck && (
              <div
                className="absolute inset-0 overflow-hidden rounded-t-[4px] rounded-b-[12px]"
                style={{
                  transform:
                    deck === "underside"
                      ? `translateZ(-${baseThickness + 0.1}px)`
                      : undefined,
                }}
              >
                <HardwareSurface part={deck} rgb={finish.edgeRgb} />
              </div>
            )}
            {showLip && (
              <div
                className="absolute inset-x-[12px] top-full"
                style={{
                  height: baseThickness,
                  transformOrigin: "top",
                  transform: "translateY(0.1px) rotateX(-90deg)",
                }}
              >
                <HardwareSurface part="laptop-base" rgb={finish.edgeRgb} />
              </div>
            )}
          </div>
        </div>
      </div>
    );
  };

  if (type.startsWith("device-")) {
    return renderDeviceFrame();
  }

  if (type === "none" && transparentImage) {
    return (
      <div
        style={{
          padding: borderWidth > 0 ? `${borderWidth}px` : undefined,
          backgroundColor: "transparent",
        }}
      >
        {borderWidth > 0 && (
          <svg
            aria-hidden="true"
            width="0"
            height="0"
            className="absolute pointer-events-none"
          >
            <defs>
              <filter
                id={borderFilterId}
                filterUnits="userSpaceOnUse"
                x={-borderWidth}
                y={-borderWidth}
                width={transparentImage.width + 2 * borderWidth}
                height={transparentImage.height + 2 * borderWidth}
              >
                <feMorphology
                  in="SourceAlpha"
                  operator="dilate"
                  radius={borderWidth}
                  result="dilated"
                />
                <feFlood floodColor={borderColor} result="color" />
                <feComposite
                  in="color"
                  in2="dilated"
                  operator="in"
                  result="outline"
                />
                <feMerge>
                  <feMergeNode in="outline" />
                  <feMergeNode in="SourceGraphic" />
                </feMerge>
              </filter>
            </defs>
          </svg>
        )}
        <div
          style={{
            filter: borderWidth > 0 ? `url(#${borderFilterId})` : undefined,
          }}
        >
          {children}
        </div>
      </div>
    );
  }

  const framed = type !== "none";
  const inset = framed ? WINDOW_INSET : 0;
  return (
    <div
      style={{
        borderRadius: borderRadius + borderWidth + inset,
        border:
          borderWidth > 0 ? `${borderWidth}px solid ${borderColor}` : undefined,
        overflow: "hidden",
        backgroundColor: framed
          ? darkMode
            ? "#252528"
            : "#fff"
          : "transparent",
        padding: `0 ${inset}px ${inset}px`,
        boxShadow: framed
          ? `inset 0 0 0 1px ${darkMode ? "#ffffff20" : "#00000014"}`
          : undefined,
      }}
    >
      {framed && renderTitleBar()}
      <div style={framed ? { borderRadius, overflow: "hidden" } : undefined}>
        {children}
      </div>
    </div>
  );
};

export default WindowFrameComponent;
