import type React from "react";
import { useId } from "react";
import { FINISH_STYLES } from "../lib/deviceFinishStyles";
import { LAPTOP, type LaptopView } from "../lib/laptopGeometry";
import type { DeviceFinish, DeviceOrientation } from "../lib/types";
import { HardwareSurface } from "./HardwareSurface";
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

function ChargingEdge({
  depth,
  landscape,
  speakerCount = 4,
  slots = false,
}: {
  depth: number;
  landscape: boolean;
  speakerCount?: number;
  slots?: boolean;
}) {
  const hole =
    "rounded-full bg-[#15161a] shadow-[inset_0_0.5px_0.5px_#000,0_0.5px_0.5px_#ffffff66]";
  const speakerGroup = (
    <div
      className={`flex items-center ${landscape ? "flex-col gap-[3px]" : "gap-[3px]"}`}
    >
      {slots ? (
        <i
          className={`${hole} ${landscape ? "w-[2.5px] h-[14px]" : "w-[14px] h-[2.5px]"}`}
        />
      ) : (
        <i
          style={{
            width: landscape ? 2.5 : speakerCount * 5.5 - 3,
            height: landscape ? speakerCount * 5.5 - 3 : 2.5,
            background:
              "radial-gradient(circle at 1.25px 1.25px, #15161a 1px, transparent 1.4px) 0 0 / 5.5px 5.5px",
          }}
        />
      )}
    </div>
  );

  return (
    <div
      aria-hidden="true"
      className={`pointer-events-none absolute flex items-center justify-center ${
        landscape
          ? "right-[-0.1px] top-1/2 flex-col gap-[10px]"
          : "bottom-[-0.1px] left-1/2 gap-[10px]"
      }`}
      style={{
        width: landscape ? depth : undefined,
        height: landscape ? undefined : depth,
        transform: landscape
          ? `translate(50%, -50%) translateZ(${-depth / 2}px) rotateY(90deg)`
          : `translate(-50%, 50%) translateZ(${-depth / 2}px) rotateX(90deg)`,
      }}
    >
      {speakerGroup}
      <i
        className={`rounded-full bg-[#121317] ring-[0.6px] ring-white/20 shadow-[inset_0_1px_1.5px_#000] ${
          landscape ? "w-[4.5px] h-[14px]" : "w-[14px] h-[4.5px]"
        }`}
      />
      {speakerGroup}
    </div>
  );
}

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
  reflectionStrength = 35,
  reflectionAngle = 120,
  reflectionPosition = 32,
  rotateX = 0,
  rotateY = 0,
  rotateZ = 0,
  laptopView,
  transparentImage = false,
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
  reflectionStrength?: number;
  reflectionAngle?: number;
  reflectionPosition?: number;
  rotateX?: number;
  rotateY?: number;
  rotateZ?: number;
  laptopView?: LaptopView & { pose: string };
  transparentImage?: boolean;
}) => {
  const borderFilterId = useId();
  const renderTitleBar = () => {
    if (type === "macos") {
      return (
        <div
          className={`flex items-center px-3 py-1.5 ${darkMode ? "bg-[#2d2d2d]" : "bg-[#ececec]"}`}
        >
          <div className="flex gap-2">
            <div className="w-3 h-3 rounded-full bg-[#ff5f57]"></div>
            <div className="w-3 h-3 rounded-full bg-[#febc2e]"></div>
            <div className="w-3 h-3 rounded-full bg-[#28c840]"></div>
          </div>
        </div>
      );
    }

    if (type === "windows") {
      return (
        <div
          className={`flex items-center justify-end px-3 py-1.5 ${darkMode ? "bg-[#202020]" : "bg-[#f3f3f3]"} border-b ${darkMode ? "border-[#2d2d2d]" : "border-[#e0e0e0]"}`}
        >
          <div className="flex gap-0">
            <div
              className={`flex items-center justify-center w-10 h-6 hover:bg-opacity-10 ${darkMode ? "hover:bg-white" : "hover:bg-black"} transition-colors`}
            >
              <div
                className={`w-2 h-[1px] ${darkMode ? "bg-white" : "bg-black"}`}
              ></div>
            </div>
            <div
              className={`flex items-center justify-center w-10 h-6 hover:bg-opacity-10 ${darkMode ? "hover:bg-white" : "hover:bg-black"} transition-colors`}
            >
              <div
                className={`w-2 h-2 border ${darkMode ? "border-white" : "border-black"}`}
              ></div>
            </div>
            <div className="flex items-center justify-center w-10 h-6 hover:bg-[#c42b1c] transition-colors group">
              <svg
                aria-hidden="true"
                className={`w-2 h-2 ${darkMode ? "stroke-white" : "stroke-black"} group-hover:stroke-white`}
                viewBox="0 0 10 10"
              >
                <path
                  d="M 0 0 L 10 10 M 10 0 L 0 10"
                  strokeWidth="1.5"
                  strokeLinecap="round"
                />
              </svg>
            </div>
          </div>
        </div>
      );
    }

    if (type === "browser") {
      return (
        <div className={`${darkMode ? "bg-[#2d2d2d]" : "bg-[#f5f5f5]"}`}>
          <div
            className={`flex items-center px-3 py-1.5 border-b ${darkMode ? "border-[#3d3d3d]" : "border-[#e0e0e0]"}`}
          >
            <div className="flex gap-2 mr-4">
              <div className="w-3 h-3 rounded-full bg-[#ff5f57]"></div>
              <div className="w-3 h-3 rounded-full bg-[#febc2e]"></div>
              <div className="w-3 h-3 rounded-full bg-[#28c840]"></div>
            </div>
            <div
              className={`flex-1 h-6 rounded-md ${darkMode ? "bg-[#1e1e1e]" : "bg-white"} px-3 flex items-center text-xs ${darkMode ? "text-gray-400" : "text-gray-600"}`}
            >
              <span>{address}</span>
            </div>
          </div>
        </div>
      );
    }

    if (type === "macos-unified") {
      return (
        <div
          className={`flex items-center px-3 py-1.5 ${darkMode ? "bg-[#2d2d2d]" : "bg-[#ececec]"}`}
        >
          <div className="flex gap-2">
            <div className="w-3 h-3 rounded-full bg-[#a8a8a8]"></div>
            <div className="w-3 h-3 rounded-full bg-[#a8a8a8]"></div>
            <div className="w-3 h-3 rounded-full bg-[#a8a8a8]"></div>
          </div>
        </div>
      );
    }

    return null;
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
    const shellDepth = (
      depth: number,
      radius: number,
      bottomRadius = radius,
      pitch = rotateX,
    ) => (
      <ShellDepth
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
    const keyStyle = {
      background: `linear-gradient(${isLandscape ? 0 : 90}deg, #0007, #fff4 34%, #fff0 65%, #0004), ${finish.buttonBg}`,
      boxShadow: "inset 0 .5px .5px #fff5, inset 0 -.5px .5px #0008",
      transform: `translateZ(-8px) ${isLandscape ? "rotateX(62deg)" : "rotateY(62deg)"}`,
    };

    if (type === "device-iphone") {
      return (
        <div
          className={`relative ${
            isLandscape ? "w-[456px] h-[220px]" : "w-[220px] h-[456px]"
          }`}
          style={{ transformStyle: "preserve-3d" }}
        >
          {shellDepth(20, 44)}
          <ChargingEdge depth={20} landscape={isLandscape} speakerCount={4} />
          <div
            className="absolute inset-0 rounded-[44px] border"
            style={frontFaceStyle}
          >
            <HardwareSurface
              part={type}
              rgb={finish.edgeRgb}
              landscape={isLandscape}
            />
            <div className="absolute inset-[8px] rounded-[35px] overflow-hidden bg-[#08090b] flex items-center justify-center">
              {children}
              {screenGlare}
              <div
                aria-hidden="true"
                className={`pointer-events-none absolute z-20 rounded-full bg-[#050507] flex items-center justify-end ${
                  isLandscape
                    ? "left-[5px] top-1/2 -translate-y-1/2 w-[13px] h-[48px] flex-col pb-[4px]"
                    : "top-[5px] left-1/2 -translate-x-1/2 w-[48px] h-[13px] pr-[4px]"
                }`}
              >
                <span className="size-[5px] rounded-full" style={lensStyle} />
              </div>
            </div>
          </div>
          {isLandscape ? (
            <>
              <span
                aria-hidden="true"
                className="absolute -bottom-[2.5px] left-[20%] h-[2px] w-[12px] rounded-b-sm"
                style={keyStyle}
              />
              <span
                aria-hidden="true"
                className="absolute -bottom-[2.5px] left-[30%] h-[2px] w-[24px] rounded-b-sm"
                style={keyStyle}
              />
              <span
                aria-hidden="true"
                className="absolute -bottom-[2.5px] left-[40%] h-[2px] w-[24px] rounded-b-sm"
                style={keyStyle}
              />
              <span
                aria-hidden="true"
                className="absolute -top-[2.5px] left-[28%] h-[2px] w-[34px] rounded-t-sm"
                style={keyStyle}
              />
            </>
          ) : (
            <>
              <span
                aria-hidden="true"
                className="absolute -left-[2.5px] top-[20%] w-[2px] h-[12px] rounded-l-sm"
                style={keyStyle}
              />
              <span
                aria-hidden="true"
                className="absolute -left-[2.5px] top-[30%] w-[2px] h-[24px] rounded-l-sm"
                style={keyStyle}
              />
              <span
                aria-hidden="true"
                className="absolute -left-[2.5px] top-[40%] w-[2px] h-[24px] rounded-l-sm"
                style={keyStyle}
              />
              <span
                aria-hidden="true"
                className="absolute -right-[2.5px] top-[28%] w-[2px] h-[34px] rounded-r-sm"
                style={keyStyle}
              />
            </>
          )}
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
          <ChargingEdge depth={21} landscape={isLandscape} slots />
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
          {isLandscape ? (
            <>
              <span
                aria-hidden="true"
                className="absolute -top-[2.5px] left-[24%] h-[2px] w-[22px] rounded-t-sm"
                style={keyStyle}
              />
              <span
                aria-hidden="true"
                className="absolute -top-[2.5px] left-[36%] h-[2px] w-[33px] rounded-t-sm"
                style={keyStyle}
              />
            </>
          ) : (
            <>
              <span
                aria-hidden="true"
                className="absolute -right-[2.5px] top-[24%] w-[2px] h-[22px] rounded-r-sm"
                style={keyStyle}
              />
              <span
                aria-hidden="true"
                className="absolute -right-[2.5px] top-[35%] w-[2px] h-[33px] rounded-r-sm"
                style={keyStyle}
              />
            </>
          )}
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
          <ChargingEdge depth={9} landscape={isLandscape} speakerCount={5} />
          {isLandscape ? (
            <>
              <span
                aria-hidden="true"
                className="absolute -top-[2.5px] right-[18%] h-[2px] w-[18px] rounded-t-sm"
                style={keyStyle}
              />
              <span
                aria-hidden="true"
                className="absolute -top-[2.5px] right-[26%] h-[2px] w-[18px] rounded-t-sm"
                style={keyStyle}
              />
              <span
                aria-hidden="true"
                className="absolute -left-[2.5px] top-[14%] w-[2px] h-[22px] rounded-l-sm"
                style={keyStyle}
              />
            </>
          ) : (
            <>
              <span
                aria-hidden="true"
                className="absolute -right-[2.5px] top-[16%] w-[2px] h-[18px] rounded-r-sm"
                style={keyStyle}
              />
              <span
                aria-hidden="true"
                className="absolute -right-[2.5px] top-[24%] w-[2px] h-[18px] rounded-r-sm"
                style={keyStyle}
              />
              <span
                aria-hidden="true"
                className="absolute -top-[2.5px] right-[14%] h-[2px] w-[22px] rounded-t-sm"
                style={keyStyle}
              />
            </>
          )}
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
      return (
        <div
          className="relative inline-flex flex-col items-center"
          style={{ transformStyle: "preserve-3d" }}
        >
          <div
            aria-hidden="true"
            className="relative h-[41px] w-[106px]"
            style={{ transform: "translateZ(-14px)" }}
          >
            <HardwareSurface part="upper-band" rgb={finish.edgeRgb} />
          </div>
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
              className="absolute -right-[7px] top-[25%] w-[7px] h-[26px] rounded-r-[3px]"
              style={{
                background: `repeating-linear-gradient(0deg, #0006 0 .7px, #fff3 1px, transparent 1.8px), linear-gradient(90deg, #0007, #fff3 50%, #0003), ${finish.buttonBg}`,
                boxShadow: "inset -1px 0 1px #0006",
                transform: "translateZ(-11px) rotateY(45deg)",
              }}
            />
            <span
              aria-hidden="true"
              className="absolute -right-[2.5px] top-[52%] w-[2px] h-[22px] rounded-r-sm"
              style={keyStyle}
            />
          </div>
          <div
            aria-hidden="true"
            className="relative h-[41px] w-[106px]"
            style={{ transform: "translateZ(-14px)" }}
          >
            <HardwareSurface part="lower-band" rgb={finish.edgeRgb} />
          </div>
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
                x="-50%"
                y="-50%"
                width="200%"
                height="200%"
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

  return (
    <div
      style={{
        borderRadius: `${borderRadius + borderWidth}px`,
        border:
          borderWidth > 0 ? `${borderWidth}px solid ${borderColor}` : undefined,
        overflow: "hidden",
        backgroundColor: "transparent",
      }}
    >
      {type !== "none" && renderTitleBar()}
      <div>{children}</div>
    </div>
  );
};

export default WindowFrameComponent;
