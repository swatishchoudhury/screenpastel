import { ImagePlus, Move3d, RotateCw } from "lucide-react";
import type React from "react";
import { useId, useLayoutEffect, useRef, useState } from "react";
import {
  artworkFilterBounds,
  fitArtwork,
  projectArtworkPoint,
} from "../lib/canvas";
import {
  getLaptopView,
  LAPTOP,
  laptopHandleBounds,
  projectLaptopEdge,
} from "../lib/laptopGeometry";
import type { EditorState } from "../lib/types";
import { DeviceScreen } from "./DeviceScreen";
import WindowFrameComponent, { WINDOW_INSET } from "./WindowFrameComponent";

interface WindowStackComponentProps {
  state: EditorState;
  canvasZoom: number;
  hideHandles: boolean;
  onScreenPan: (x: number, y: number) => void;
  onScreenPanEnd: () => void;
  onAddScreenshot: () => void;
  shadowString: string;
  onScaleStart?: (e: React.PointerEvent<HTMLDivElement>) => void;
  onRotateStart?: (e: React.PointerEvent<HTMLDivElement>) => void;
  on3DRotateStart?: (e: React.PointerEvent<HTMLDivElement>) => void;
  showHandles?: boolean;
}

const WindowStackComponent: React.FC<WindowStackComponentProps> = ({
  state,
  canvasZoom,
  hideHandles,
  onScreenPan,
  onScreenPanEnd,
  onAddScreenshot,
  shadowString,
  onScaleStart,
  onRotateStart,
  on3DRotateStart,
  showHandles,
}) => {
  const {
    image,
    stack,
    scale,
    rotation,
    positionX,
    positionY,
    rotateX,
    rotateY,
    rotateZ,
    flipX,
    flipY,
  } = state;
  const frameProps = {
    type: state.frame.type,
    darkMode: state.frameDarkMode,
    borderRadius: state.borderRadius,
    borderWidth: state.border.width,
    borderColor: state.border.color,
    address: state.address,
    deviceFinish: state.deviceFinish,
    deviceOrientation: state.deviceOrientation,
    watchBand: state.watchBand,
    reflectionStrength: state.reflectionStrength,
    reflectionAngle: state.reflectionAngle,
    reflectionPosition: state.reflectionPosition,
  };
  const renderResizeHandles = (
    hw: number,
    hh: number,
    project: (px: number, py: number) => { x: number; y: number },
  ) => {
    if (!onScaleStart || hw === 0 || hh === 0) return null;
    const hitArea =
      "absolute flex items-center justify-center pointer-events-auto z-50 w-10 h-10 -translate-x-1/2 -translate-y-1/2 touch-none";
    const dot = `w-3.5 h-3.5 md:w-3 md:h-3 border border-primary/60 bg-background/90 rounded-full transition-[opacity,transform] hover:scale-110 shadow-sm md:hover:border-primary ${hideHandles ? "opacity-0" : showHandles ? "opacity-100" : "opacity-0 group-hover:opacity-100"}`;

    const corners = [
      { id: "top-left", ...project(-hw, -hh), cursor: "cursor-nwse-resize" },
      { id: "top-right", ...project(hw, -hh), cursor: "cursor-nesw-resize" },
      { id: "bottom-left", ...project(-hw, hh), cursor: "cursor-nesw-resize" },
      { id: "bottom-right", ...project(hw, hh), cursor: "cursor-nwse-resize" },
    ];
    const topCenter = project(0, -hh);

    return (
      <>
        {corners.map((corner) => (
          <div
            key={corner.id}
            data-export-ignore="true"
            className={`${hitArea} ${corner.cursor}`}
            style={{
              top: `calc(50% + ${corner.y}px)`,
              left: `calc(50% + ${corner.x}px)`,
              scale: handleScale,
            }}
            onPointerDown={onScaleStart}
          >
            <div className={dot} />
          </div>
        ))}
        {onRotateStart && (
          <div
            data-export-ignore="true"
            className={`absolute flex flex-col items-center transition-opacity z-50 pointer-events-auto touch-none ${hideHandles ? "opacity-0" : showHandles ? "opacity-100" : "opacity-0 group-hover:opacity-100"}`}
            style={{
              left: `calc(50% + ${topCenter.x}px)`,
              top: `calc(50% + ${topCenter.y}px)`,
              transformOrigin: "bottom center",
              transform: `translate(-50%, -100%) scale(${handleScale})`,
            }}
          >
            <div
              className="flex items-center justify-center p-2 cursor-grab text-primary/80 hover:text-primary transition-colors"
              onPointerDown={onRotateStart}
              data-tooltip="Drag to rotate"
            >
              <div className="flex items-center justify-center w-6 h-6 border border-primary/60 bg-background/90 rounded-full shadow-sm md:hover:border-primary pointer-events-none transition-transform hover:scale-110">
                <RotateCw className="w-3.5 h-3.5" strokeWidth={2.5} />
              </div>
            </div>
            <div className="w-px h-2.5 bg-primary/40 -mt-1" />
          </div>
        )}
      </>
    );
  };
  const hasTransparency = image?.hasTransparency ?? false;

  const has3D = rotateX !== 0 || rotateY !== 0 || rotateZ !== 0;
  const isDevice = frameProps.type.startsWith("device-");
  const layer = useRef<HTMLDivElement>(null);
  const [artwork, setArtwork] = useState({ width: 0, height: 0 });
  // biome-ignore lint/correctness/useExhaustiveDependencies: A screenshot swap must remeasure the frame before paint, ahead of ResizeObserver.
  useLayoutEffect(() => {
    const element = layer.current;
    if (!element) return;
    const measure = () => {
      const width = element.offsetWidth;
      const height = element.offsetHeight;
      if (!width || !height) return;
      setArtwork((previous) =>
        previous.width === width && previous.height === height
          ? previous
          : { width, height },
      );
    };
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(element);
    return () => observer.disconnect();
  }, [image]);
  const isLaptop = frameProps.type === "device-macbook";
  const bounds = isLaptop
    ? {
        width: LAPTOP.width + LAPTOP.deckDepth,
        height: LAPTOP.lidHeight + LAPTOP.deckDepth,
      }
    : artwork;
  const fittedScale = fitArtwork(
    state.artworkFitSize ?? state.canvasSize,
    bounds,
    state.padding,
    isDevice,
  );
  const artworkScale = scale * fittedScale;
  const detailId = useId();
  const tilted =
    rotateX !== 0 ||
    rotateY !== 0 ||
    (isLaptop && state.laptopLidRotation !== 0);
  const sharpen = image && (tilted || (rotation + rotateZ) % 90 !== 0);
  // Keep the hit targets in screen pixels, including when a small image is enlarged.
  const handleScale = 1 / (artworkScale * canvasZoom);
  const useAlphaSilhouette =
    isDevice || (frameProps.type === "none" && hasTransparency);
  const dropShadowFilter = useAlphaSilhouette
    ? state.shadows
        .filter((shadow) => shadow.enabled && shadow.opacity > 0)
        .map(({ offsetX, offsetY, blur, color, opacity }) => {
          const alpha = Math.round(opacity * 255)
            .toString(16)
            .padStart(2, "0");
          return `drop-shadow(${offsetX}px ${offsetY}px ${blur / 2}px ${color}${alpha})`;
        })
        .join(" ") || undefined
    : undefined;

  const renderScreen = (behind: boolean) => {
    if (!image) {
      return (
        <button
          type="button"
          data-export-ignore="true"
          disabled={behind}
          onPointerDown={(event) => event.stopPropagation()}
          onClick={onAddScreenshot}
          className={`flex flex-col items-center justify-center gap-2 text-sm text-white/80 hover:text-white focus-visible:outline-offset-[-4px] ${isDevice ? "size-full" : "h-48 w-80 bg-neutral-900/90"}`}
        >
          {!behind && (
            <>
              <ImagePlus aria-hidden="true" className="size-6" />
              Add screenshot
            </>
          )}
        </button>
      );
    }
    if (behind && stack.effect === "silhouette")
      return (
        <div
          className="w-full bg-black opacity-50"
          style={{
            height: isDevice ? "100%" : image.height,
            width: isDevice ? "100%" : image.width,
          }}
        />
      );
    if (isDevice) {
      return (
        <DeviceScreen
          src={image.src}
          framing={state.framing}
          dimmed={behind}
          flipX={flipX}
          flipY={flipY}
          onMove={behind ? undefined : onScreenPan}
          onEnd={onScreenPanEnd}
        />
      );
    }
    return (
      // biome-ignore lint/performance/noImgElement: Export needs the original local data URL.
      <img
        src={image.src}
        decoding="sync"
        alt="Screenshot"
        className="block max-w-none object-contain"
        style={{
          width: image.width,
          height: image.height,
          filter: behind ? "brightness(.8)" : undefined,
          transform: `scale(${flipX ? -1 : 1}, ${flipY ? -1 : 1})`,
        }}
      />
    );
  };

  const spin = `rotate(${rotation}deg) rotateX(${rotateX}deg) rotateY(${rotateY}deg) rotateZ(${rotateZ}deg)`;
  const laptopView = isLaptop ? getLaptopView(state) : undefined;
  const cameraDistance = laptopView?.distance ?? state.perspective;
  const closedWatch =
    frameProps.type === "device-watch" && state.watchBand === "closed";
  const devicePose = `perspective(${cameraDistance}px) ${spin}${closedWatch ? " translateZ(118px)" : ""}`;
  const projectedCorners = laptopView
    ? laptopHandleBounds(laptopView, state, 40 * handleScale)
    : frameProps.type === "device-watch" && (rotateX || rotateY)
      ? (closedWatch ? [-110, 118] : [-27, 0]).flatMap((z) =>
          [-1, 1].flatMap((x) =>
            [-1, 1].map((y) =>
              projectArtworkPoint(
                (x * artwork.width) / 2,
                (y * artwork.height) / 2,
                z,
                state,
                cameraDistance,
              ),
            ),
          ),
        )
      : undefined;
  const layerPose = isDevice
    ? devicePose
    : has3D
      ? `perspective(${state.perspective}px) ${spin}`
      : spin;

  function renderLayer(behind: boolean) {
    const frame = (
      <WindowFrameComponent
        {...frameProps}
        transparentImage={image?.hasTransparency ? image : undefined}
        laptopView={laptopView && { ...laptopView, pose: devicePose }}
        rotateX={rotateX}
        rotateY={rotateY}
        rotateZ={rotateZ}
      >
        {renderScreen(behind)}
      </WindowFrameComponent>
    );
    if (!isDevice) {
      return (
        <div
          className="relative flex"
          style={{
            transform: layerPose,
            transformStyle: has3D ? "preserve-3d" : undefined,
            boxShadow:
              !behind && !useAlphaSilhouette ? shadowString : undefined,
            borderRadius:
              !behind && !useAlphaSilhouette
                ? frameProps.borderRadius +
                  frameProps.borderWidth +
                  (frameProps.type === "none" ? 0 : WINDOW_INSET)
                : undefined,
          }}
        >
          {frame}
        </div>
      );
    }
    return (
      <div
        data-device-pose=""
        className="relative flex"
        style={{
          transform: isLaptop ? undefined : devicePose,
          transformStyle: "preserve-3d",
        }}
      >
        {frame}
      </div>
    );
  }

  return (
    <div
      ref={layer}
      data-transform-container
      className="relative inline-flex w-max shrink-0 items-center justify-center cursor-move group"
      style={{
        transform: `translateX(${positionX}px) translateY(${positionY}px) scale(${artworkScale})`,
      }}
    >
      <div
        data-export-ignore="true"
        className="absolute inset-0 pointer-events-none z-50"
      >
        {renderResizeHandles(
          artwork.width / 2,
          artwork.height / 2,
          (px, py) => {
            if (projectedCorners) {
              const xs = projectedCorners.map(({ x }) => x);
              const ys = projectedCorners.map(({ y }) => y);
              const left = Math.min(...xs);
              const right = Math.max(...xs);
              return {
                x: px === 0 ? (left + right) / 2 : px < 0 ? left : right,
                y: py < 0 ? Math.min(...ys) : Math.max(...ys),
              };
            }
            if (laptopView) {
              return projectLaptopEdge(
                px,
                py < 0 ? "lid" : "front",
                laptopView,
                state,
              );
            }
            return projectArtworkPoint(px, py, 0, state, cameraDistance);
          },
        )}
      </div>
      {image && on3DRotateStart && (
        <div
          data-export-ignore="true"
          className={`absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 flex items-center justify-center transition-opacity z-50 pointer-events-auto touch-none ${
            hideHandles
              ? "opacity-0"
              : showHandles
                ? "opacity-100"
                : "opacity-0 group-hover:opacity-100"
          }`}
          data-tooltip="Drag to tilt"
          style={{ scale: handleScale }}
          onPointerDown={on3DRotateStart}
        >
          <div className="relative flex items-center justify-center size-11 rounded-full bg-background/20 backdrop-blur-md border border-white/30 shadow-2xl cursor-grab active:cursor-grabbing hover:scale-110 transition-transform group/3d overflow-hidden">
            <div className="absolute inset-0 bg-gradient-to-br from-primary/20 to-transparent opacity-50" />
            <div className="relative flex items-center justify-center size-8 rounded-full border border-white/40 bg-white/10 shadow-inner">
              <Move3d
                className="w-5 h-5 text-white drop-shadow-sm"
                strokeWidth={1.5}
              />
            </div>
            <div className="absolute inset-0 border-[6px] border-white/5 rounded-full pointer-events-none" />
          </div>
        </div>
      )}
      {stack.enabled &&
        Array.from({ length: stack.count - 1 }).map((_, i) => {
          const index = stack.count - 2 - i;
          const offsetX = (index + 1) * stack.offsetX;
          const offsetY = (index + 1) * stack.offsetY;
          const scaleValue = stack.scale ** (index + 1);

          return (
            <div
              key={index}
              className="absolute left-1/2 top-0 pointer-events-none"
              style={{
                transform: `translateX(calc(-50% + ${offsetX}px)) translateY(${offsetY}px) scaleX(${scaleValue})`,
                transformOrigin: "top center",
                opacity: stack.opacity,
                filter: stack.blur ? `blur(${stack.blur}px)` : undefined,
                width: "100%",
                transformStyle: has3D ? "preserve-3d" : undefined,
              }}
            >
              {renderLayer(true)}
            </div>
          );
        })}

      {sharpen && (
        <svg aria-hidden="true" className="absolute size-0">
          <defs>
            {/* Restore edge contrast after projection, preserving flat colors and alpha. */}
            <filter
              id={detailId}
              filterUnits="userSpaceOnUse"
              {...artworkFilterBounds(state, artwork, artworkScale)}
              colorInterpolationFilters="sRGB"
            >
              <feConvolveMatrix
                order="3"
                kernelMatrix="0 -1 0 -1 12 -1 0 -1 0"
                divisor="8"
                preserveAlpha="true"
              />
            </filter>
          </defs>
        </svg>
      )}
      <div
        style={{
          filter: sharpen
            ? `${dropShadowFilter ?? ""} url(#${detailId})`
            : dropShadowFilter,
          isolation: useAlphaSilhouette ? "isolate" : undefined,
        }}
        className={`relative z-10 ${tilted ? "" : "[&_img]:will-change-transform"}`}
      >
        {renderLayer(false)}
      </div>
    </div>
  );
};

export default WindowStackComponent;
