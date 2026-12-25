"use client";

import {
  AlertTriangle,
  Check,
  ChevronsLeft,
  Copy,
  Download,
  Frame,
  Layers,
  Loader2,
  Maximize,
  Minus,
  Palette,
  PanelTop,
  Plus,
  Redo2,
  Replace,
  RotateCcw,
  Trash2,
  Undo2,
  Upload,
} from "lucide-react";
import type React from "react";
import { useCallback, useEffect, useRef, useState } from "react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Slider } from "@/components/ui/slider";
import About from "../components/About";
import BackgroundControls from "../components/BackgroundControls";
import BorderControls from "../components/BorderControls";
import CropTool from "../components/CropTool";
import EditorTooltip from "../components/EditorTooltip";
import {
  type AngleReadout,
  FloatingToolbar,
} from "../components/FloatingToolbar";
import ShadowControls from "../components/ShadowControls";
import TransformControls from "../components/TransformControls";
import WindowControls from "../components/WindowControls";
import WindowStackComponent from "../components/WindowStackComponent";
import { DEFAULT_CANVAS, previewSize, scaleByDistance } from "../lib/canvas";
import { CHECKERBOARD_STYLE } from "../lib/checkerboard";
import { BACKGROUNDS, FRAMES } from "../lib/data";
import {
  copyImage as copyImageUtil,
  exportImage as exportImageUtil,
} from "../lib/imageExporter";
import { DEFAULT_HINGE } from "../lib/laptopGeometry";
import { prepareScreenshot, type Screenshot } from "../lib/screenshot";
import type { EditorState } from "../lib/types";
import { useHistory } from "../lib/useHistory";

type TabType = "background" | "styling" | "shadow" | "border" | "window";

type CanvasGesture =
  | { kind: "drag"; pointerId: number; x: number; y: number; zoom: number }
  | {
      kind: "scale";
      pointerId: number;
      centerX: number;
      centerY: number;
      initialScale: number;
      initialDistance: number;
    }
  | {
      kind: "rotation";
      pointerId: number;
      centerX: number;
      centerY: number;
      initialAngle: number;
      initialRotation: number;
    }
  | {
      kind: "tilt";
      pointerId: number;
      x: number;
      y: number;
      initialRotateX: number;
      initialRotateY: number;
    }
  | { kind: "pinch"; initialScale: number; initialDistance: number };

type TouchPoint = { x: number; y: number };

function touchDistance(points: Map<number, TouchPoint>) {
  const [a, b] = points.values();
  return Math.hypot(a.x - b.x, a.y - b.y);
}

const INITIAL_STATE: EditorState = {
  image: null,
  frame: FRAMES[0],
  background: BACKGROUNDS[0],
  shadows: [
    {
      id: "1",
      offsetX: 0,
      offsetY: 7,
      blur: 14,
      spread: 0,
      color: "#000000",
      opacity: 0.3,
      enabled: true,
    },
  ],
  borderRadius: 12,
  padding: 60,
  scale: 1,
  rotation: 0,
  border: { width: 0, color: "#ffffff" },
  stack: {
    enabled: false,
    count: 3,
    offsetX: 0,
    offsetY: -10,
    scale: 0.95,
    opacity: 0.5,
    blur: 0,
    effect: "default",
  },
  frameDarkMode: false,
  deviceFinish: "graphite",
  deviceOrientation: "portrait",
  watchBand: "open",
  ...DEFAULT_HINGE,
  laptopTiltTarget: "keyboard",
  reflectionStrength: 35,
  reflectionAngle: 120,
  reflectionPosition: 32,
  framing: { fit: "fit", x: 50, y: 50, zoom: 100 },
  gradient: {
    direction: 135,
    stops: [
      { id: "1", position: 0, color: "#a8edea", opacity: 100 },
      { id: "2", position: 100, color: "#fed6e3", opacity: 100 },
    ],
  },
  address: "https://screenpastel.swatish.com",
  backgroundTintColor: "#000000",
  backgroundTintOpacity: 0,
  backgroundBlur: 0,
  positionX: 0,
  positionY: 0,
  canvasSize: DEFAULT_CANVAS,
  artworkFitSize: null,
  flipX: false,
  flipY: false,
  perspective: 1000,
  rotateX: 0,
  rotateY: 0,
  rotateZ: 0,
};

function withScreenshot(
  state: EditorState,
  image: Screenshot | null,
): EditorState {
  return {
    ...state,
    image,
    originalImage: image?.src ?? null,
    cropRegion: null,
    artworkFitSize: state.artworkFitSize ?? state.canvasSize,
  };
}

export default function ScreenshotEditor() {
  const [activeTab, setActiveTab] = useState<TabType | null>("background");
  const [lastTab, setLastTab] = useState<TabType>("background");
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
    if (window.innerWidth < 768) {
      setActiveTab(null);
    }
  }, []);

  const [isDraggingFile, setIsDraggingFile] = useState(false);
  const [copyMessage, setCopyMessage] = useState<string>("");
  const [isCopying, setIsCopying] = useState(false);
  const [isExporting, setIsExporting] = useState(false);
  const [exportError, setExportError] = useState(false);
  const [showConfirmDialog, setShowConfirmDialog] = useState(false);
  const [showCropTool, setShowCropTool] = useState(false);

  const [canvasZoom, setCanvasZoom] = useState(1);
  const manualZoomRef = useRef(false);
  const updateManualZoom = useCallback(
    (updater: number | ((z: number) => number)) => {
      manualZoomRef.current = true;
      setCanvasZoom(updater);
    },
    [],
  );

  const {
    state,
    setState,
    commit,
    undo,
    redo,
    canUndo,
    canRedo,
    resetHistory,
  } = useHistory(INITIAL_STATE);

  const gesture = useRef<CanvasGesture | null>(null);
  const touches = useRef(new Map<number, TouchPoint>());
  const [readout, setReadout] = useState<AngleReadout | "scale" | null>(null);
  const [showGuides, setShowGuides] = useState({ x: false, y: false });

  const DRAG_SNAP_THRESHOLD = 6;
  const ROTATION_SNAP_POINTS = [
    0, 45, 90, 135, 180, 270, 360, -45, -90, -135, -180, -270, -360,
  ];
  const ROTATION_SNAP_THRESHOLD = 3;
  const [showHandles, setShowHandles] = useState(false);
  const handleTimeoutRef = useRef<NodeJS.Timeout | null>(null);

  // Capture both touches before a screen pan or handle can consume the second one.
  const trackTouch = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.pointerType !== "touch") return;
    const points = touches.current;
    if (e.isPrimary) points.clear();
    if (points.size >= 2) return;
    points.set(e.pointerId, { x: e.clientX, y: e.clientY });
    if (points.size !== 2) return;

    e.preventDefault();
    e.stopPropagation();
    gesture.current = {
      kind: "pinch",
      initialDistance: touchDistance(points),
      initialScale: state.scale,
    };
    for (const id of points.keys()) e.currentTarget.setPointerCapture(id);
    setShowGuides({ x: false, y: false });
    setShowHandles(false);
    setReadout("scale");
  };

  useEffect(() => {
    const handlePointerMove = (e: PointerEvent) => {
      const point = touches.current.get(e.pointerId);
      if (point) {
        point.x = e.clientX;
        point.y = e.clientY;
      }
      const active = gesture.current;
      if (!active) return;
      if (active.kind === "pinch" ? !point : active.pointerId !== e.pointerId)
        return;
      if (active.kind === "drag") {
        let newX = (e.clientX - active.x) / active.zoom;
        let newY = (e.clientY - active.y) / active.zoom;
        const snappedX = Math.abs(newX) <= DRAG_SNAP_THRESHOLD;
        const snappedY = Math.abs(newY) <= DRAG_SNAP_THRESHOLD;
        if (snappedX) newX = 0;
        if (snappedY) newY = 0;
        setShowGuides({ x: snappedX, y: snappedY });
        setState((prev) => ({
          ...prev,
          positionX: newX,
          positionY: newY,
        }));
      } else if (active.kind === "pinch" || active.kind === "scale") {
        const distance =
          active.kind === "pinch"
            ? touchDistance(touches.current)
            : Math.hypot(
                e.clientX - active.centerX,
                e.clientY - active.centerY,
              );
        if (!active.initialDistance) {
          active.initialDistance = distance;
          return;
        }
        const scale = scaleByDistance(
          active.initialScale,
          active.initialDistance,
          distance,
        );
        setState((prev) => (prev.scale === scale ? prev : { ...prev, scale }));
      } else if (active.kind === "rotation") {
        const { centerX, centerY, initialAngle, initialRotation } = active;
        const dx = e.clientX - centerX;
        const dy = e.clientY - centerY;
        const currentAngle = Math.atan2(dy, dx) * (180 / Math.PI);
        let newRotation = initialRotation + (currentAngle - initialAngle);
        for (const snap of ROTATION_SNAP_POINTS) {
          if (Math.abs(newRotation - snap) <= ROTATION_SNAP_THRESHOLD) {
            newRotation = snap;
            break;
          }
        }
        setState((prev) => ({
          ...prev,
          rotation: Number(newRotation.toFixed(1)),
        }));
      } else if (active.kind === "tilt") {
        const dx = (e.clientX - active.x) / 2;
        const dy = (e.clientY - active.y) / 2;
        const newX = Math.round(
          Math.max(-90, Math.min(90, active.initialRotateX - dy)),
        );
        const newY = Math.round(
          Math.max(-90, Math.min(90, active.initialRotateY + dx)),
        );
        setState((prev) => ({
          ...prev,
          rotateX: newX,
          rotateY: newY,
        }));
      }
    };

    const handlePointerUp = (event: Event) => {
      const active = gesture.current;
      if (event instanceof PointerEvent) {
        const tracked = touches.current.delete(event.pointerId);
        if (
          active &&
          (active.kind === "pinch"
            ? !tracked
            : active.pointerId !== event.pointerId)
        )
          return;
      } else {
        touches.current.clear();
      }

      setReadout(null);
      if (!active) return;
      gesture.current = null;
      commit((prev) => prev);
      if (active.kind === "drag") setShowGuides({ x: false, y: false });
      if (active.kind === "tilt") {
        if (handleTimeoutRef.current) clearTimeout(handleTimeoutRef.current);
        handleTimeoutRef.current = setTimeout(() => {
          setShowHandles(false);
        }, 3000);
      }
      document.body.style.cursor = "default";
    };

    const handleGlobalClick = (e: MouseEvent) => {
      const container = (e.target as HTMLElement).closest(
        "[data-transform-container]",
      );
      if (!container) {
        setShowHandles(false);
      }
    };

    window.addEventListener("blur", handlePointerUp);
    document.addEventListener("pointermove", handlePointerMove);
    document.addEventListener("pointerup", handlePointerUp);
    document.addEventListener("pointercancel", handlePointerUp);
    document.addEventListener("mousedown", handleGlobalClick);
    return () => {
      window.removeEventListener("blur", handlePointerUp);
      document.removeEventListener("pointermove", handlePointerMove);
      document.removeEventListener("pointerup", handlePointerUp);
      document.removeEventListener("pointercancel", handlePointerUp);
      document.removeEventListener("mousedown", handleGlobalClick);
      if (handleTimeoutRef.current) clearTimeout(handleTimeoutRef.current);
    };
  }, [commit, setState]);

  const desktopCanvasRef = useRef<HTMLDivElement>(null);
  const mobileCanvasRef = useRef<HTMLDivElement>(null);
  const canvas = previewSize(state.canvasSize);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const panelDragState = useRef<{
    startY: number;
    startOpen: boolean;
    velocity: number;
    lastY: number;
    lastTime: number;
  } | null>(null);
  const [panelDragOffset, setPanelDragOffset] = useState(0);
  const hasCanvas = state.artworkFitSize !== null;
  const [uploadError, setUploadError] = useState(false);
  const pendingUpload = useRef<FileReader | null>(null);

  useEffect(() => {
    if (!hasCanvas) {
      manualZoomRef.current = false;
      setExportError(false);
      setCanvasZoom(1);
      return;
    }

    const fitCanvas = () => {
      if (manualZoomRef.current) return;
      const isMobile = window.innerWidth < 768;
      const canvas = isMobile
        ? mobileCanvasRef.current
        : desktopCanvasRef.current;
      const main = canvas?.closest("main");
      if (!canvas || !main) return;

      const mainStyle = window.getComputedStyle(main);
      const horizontalPadding =
        Number.parseFloat(mainStyle.paddingLeft) +
        Number.parseFloat(mainStyle.paddingRight);
      const verticalPadding =
        Number.parseFloat(mainStyle.paddingTop) +
        Number.parseFloat(mainStyle.paddingBottom);
      const availableWidth = main.clientWidth - horizontalPadding;
      const availableHeight = main.clientHeight - verticalPadding;
      const canvasWidth = canvas.offsetWidth;
      const canvasHeight = canvas.offsetHeight;
      if (
        availableWidth <= 0 ||
        availableHeight <= 0 ||
        canvasWidth === 0 ||
        canvasHeight === 0
      ) {
        return;
      }

      const fit = Math.min(
        availableWidth / canvasWidth,
        availableHeight / canvasHeight,
        1,
      );
      const safety = isMobile ? 0.96 : 0.95;
      setCanvasZoom(Math.max(0.1, Math.round(fit * safety * 100) / 100));
    };

    fitCanvas();
    const observer =
      typeof ResizeObserver === "undefined"
        ? null
        : new ResizeObserver(fitCanvas);
    for (const target of [desktopCanvasRef.current, mobileCanvasRef.current]) {
      if (target) observer?.observe(target);
    }
    window.addEventListener("resize", fitCanvas);

    return () => {
      observer?.disconnect();
      window.removeEventListener("resize", fitCanvas);
    };
  }, [hasCanvas]);

  const loadScreenshot = useCallback(
    (file: File) => {
      pendingUpload.current?.abort();
      setUploadError(false);
      setExportError(false);
      const reader = new FileReader();
      pendingUpload.current = reader;
      reader.onerror = () => setUploadError(true);
      reader.onload = async () => {
        const src = reader.result;
        if (typeof src !== "string") return;
        const image = new Image();
        image.src = src;
        try {
          await image.decode();
          if (pendingUpload.current === reader) {
            const screenshot = prepareScreenshot(image);
            commit((prev) => withScreenshot(prev, screenshot));
          }
        } catch {
          if (pendingUpload.current === reader) setUploadError(true);
        }
      };
      reader.readAsDataURL(file);
    },
    [commit],
  );

  const handleImageUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.currentTarget.files?.[0];
    event.currentTarget.value = "";
    if (file) loadScreenshot(file);
  };

  const handlePaste = useCallback(
    (event: ClipboardEvent) => {
      const data = event.clipboardData;
      if (!data) return;
      const file =
        Array.from(data.items)
          .find((item) => item.type.startsWith("image/"))
          ?.getAsFile() ??
        Array.from(data.files).find((item) => item.type.startsWith("image/"));
      if (file) loadScreenshot(file);
    },
    [loadScreenshot],
  );

  useEffect(() => {
    document.addEventListener("paste", handlePaste);
    return () => document.removeEventListener("paste", handlePaste);
  }, [handlePaste]);

  useEffect(() => {
    let dragCounter = 0;

    const handleDragEnter = (e: DragEvent) => {
      e.preventDefault();
      if (
        e.dataTransfer?.items &&
        Array.from(e.dataTransfer.items).some((item) =>
          item.type.startsWith("image/"),
        )
      ) {
        dragCounter++;
        setIsDraggingFile(true);
      }
    };

    const handleDragLeave = (e: DragEvent) => {
      e.preventDefault();
      dragCounter--;
      if (dragCounter <= 0) {
        dragCounter = 0;
        setIsDraggingFile(false);
      }
    };

    const handleDragOver = (e: DragEvent) => {
      e.preventDefault();
    };

    const handleDrop = (e: DragEvent) => {
      e.preventDefault();
      dragCounter = 0;
      setIsDraggingFile(false);

      const file = e.dataTransfer?.files?.[0];
      if (file?.type.startsWith("image/")) loadScreenshot(file);
    };

    document.addEventListener("dragenter", handleDragEnter);
    document.addEventListener("dragleave", handleDragLeave);
    document.addEventListener("dragover", handleDragOver);
    document.addEventListener("drop", handleDrop);

    return () => {
      document.removeEventListener("dragenter", handleDragEnter);
      document.removeEventListener("dragleave", handleDragLeave);
      document.removeEventListener("dragover", handleDragOver);
      document.removeEventListener("drop", handleDrop);
    };
  }, [loadScreenshot]);

  const openScreenshotPicker = () => fileInputRef.current?.click();

  const removeScreenshot = () => {
    pendingUpload.current?.abort();
    pendingUpload.current = null;
    setUploadError(false);
    setExportError(false);
    commit((prev) => withScreenshot(prev, null));
  };

  const exportImage = useCallback(async () => {
    if (isExporting || isCopying) return;
    const activeCanvas = desktopCanvasRef.current?.offsetParent
      ? desktopCanvasRef.current
      : mobileCanvasRef.current;
    if (activeCanvas) {
      setIsExporting(true);
      setExportError(false);
      try {
        await exportImageUtil(activeCanvas, state.canvasSize);
      } catch (error) {
        console.error("Export failed:", error);
        setExportError(true);
      } finally {
        setIsExporting(false);
      }
    }
  }, [isCopying, isExporting, state.canvasSize]);

  const copyImage = useCallback(async () => {
    if (isCopying || isExporting) return;
    const activeCanvas = desktopCanvasRef.current?.offsetParent
      ? desktopCanvasRef.current
      : mobileCanvasRef.current;
    if (activeCanvas) {
      setIsCopying(true);
      setCopyMessage("Copying...");
      const success = await copyImageUtil(activeCanvas, state.canvasSize);
      setIsCopying(false);
      setCopyMessage(success ? "Copied!" : "Failed!");
      setTimeout(() => setCopyMessage(""), 2000);
    }
  }, [isCopying, isExporting, state.canvasSize]);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (
        (e.target instanceof HTMLInputElement && e.target.type !== "radio") ||
        e.target instanceof HTMLTextAreaElement ||
        (e.target instanceof HTMLElement && e.target.isContentEditable)
      )
        return;
      if (e.ctrlKey || e.metaKey) {
        if (e.key === "z" || e.key === "Z") {
          e.preventDefault();
          if (e.shiftKey) {
            redo();
          } else {
            undo();
          }
        } else if (e.key === "c" || e.key === "C") {
          e.preventDefault();
          if (state.image) {
            copyImage();
          }
        } else if (e.key === "s" || e.key === "S") {
          e.preventDefault();
          if (state.image) {
            exportImage();
          }
        }
      }

      if (e.key === "+" || e.key === "=") {
        e.preventDefault();
        updateManualZoom((z) => Math.min(3, z + 0.1));
      } else if (e.key === "-" || e.key === "_") {
        e.preventDefault();
        updateManualZoom((z) => Math.max(0.1, z - 0.1));
      }
    };

    document.addEventListener("keydown", handleKeyDown);
    return () => document.removeEventListener("keydown", handleKeyDown);
  }, [state.image, undo, redo, copyImage, exportImage, updateManualZoom]);

  const shadowString = state.shadows
    .filter((s) => s.enabled)
    .map((s) => {
      const r = Number.parseInt(s.color.slice(1, 3), 16);
      const g = Number.parseInt(s.color.slice(3, 5), 16);
      const b = Number.parseInt(s.color.slice(5, 7), 16);
      return `${s.offsetX}px ${s.offsetY}px ${s.blur}px ${s.spread}px rgba(${r},${g},${b},${s.opacity})`;
    })
    .join(", ");

  const tabs = [
    { id: "background" as TabType, label: "Background", icon: Palette },
    { id: "styling" as TabType, label: "Transform", icon: Maximize },
    { id: "shadow" as TabType, label: "Shadow", icon: Layers },
    { id: "border" as TabType, label: "Border", icon: Frame },
    { id: "window" as TabType, label: "Mockup", icon: PanelTop },
  ];

  const handleTabClick = (tabId: TabType) => {
    setLastTab(tabId);
    setActiveTab(activeTab === tabId ? null : tabId);
  };

  const sidebarTab = activeTab ?? lastTab;
  const sidebarLabel = activeTab ? "Hide sidebar" : "Show sidebar";
  const renderTabContent = (tab: TabType) => {
    switch (tab) {
      case "background":
        return (
          <BackgroundControls
            state={state}
            setState={setState}
            commit={commit}
          />
        );
      case "styling":
        return (
          <TransformControls
            state={state}
            setState={setState}
            commit={commit}
            onCropClick={() => setShowCropTool(true)}
            onAngleStart={setReadout}
            isCropDisabled={!state.image}
          />
        );
      case "shadow":
        return (
          <ShadowControls state={state} setState={setState} commit={commit} />
        );
      case "border":
        return (
          <BorderControls state={state} setState={setState} commit={commit} />
        );
      case "window":
        return (
          <WindowControls state={state} setState={setState} commit={commit} />
        );
      default:
        return null;
    }
  };

  const renderCanvas = (ref: React.RefObject<HTMLDivElement | null>) => (
    <>
      {!hasCanvas ? (
        <button
          type="button"
          className={`w-full max-w-full rounded-xl px-4 py-5 text-center text-muted-foreground cursor-pointer transition-colors duration-200 sm:p-8 ${
            isDraggingFile
              ? "bg-primary/5 border-2 border-dashed border-primary"
              : "hover:bg-accent/20"
          }`}
          onClick={openScreenshotPicker}
        >
          <Upload
            className={`size-10 mx-auto mb-3 sm:size-16 sm:mb-4 ${isDraggingFile ? "text-primary animate-bounce opacity-100" : "opacity-30"}`}
          />
          <span
            className={`block text-balance text-base sm:text-lg font-medium ${isDraggingFile ? "text-primary" : ""}`}
          >
            {isDraggingFile
              ? "Drop image here"
              : "Upload, paste or drop an image to get started"}
          </span>
          <span className="mt-2 hidden text-balance text-sm text-muted-foreground/70 md:block">
            Shortcuts: Ctrl+C (Copy), Ctrl+S (Export), Ctrl+V (Paste)
          </span>
        </button>
      ) : (
        <div
          ref={ref}
          className="relative overflow-hidden flex items-center justify-center select-none touch-none"
          style={canvas}
          onPointerDownCapture={trackTouch}
          onPointerDown={(e) => {
            if (!e.isPrimary || e.button !== 0) return;
            e.preventDefault();
            e.currentTarget.setPointerCapture(e.pointerId);
            const canvas = e.currentTarget;
            const zoom =
              canvas.getBoundingClientRect().width / canvas.offsetWidth || 1;
            gesture.current = {
              kind: "drag",
              pointerId: e.pointerId,
              x: e.clientX - state.positionX * zoom,
              y: e.clientY - state.positionY * zoom,
              zoom,
            };

            setShowHandles(true);
            if (handleTimeoutRef.current)
              clearTimeout(handleTimeoutRef.current);
            handleTimeoutRef.current = setTimeout(() => {
              setShowHandles(false);
            }, 3000);
          }}
        >
          {state.background.type === "transparent" && (
            <div
              data-export-ignore="true"
              className="absolute inset-0 pointer-events-none"
              style={CHECKERBOARD_STYLE}
            />
          )}
          <div
            className="absolute pointer-events-none"
            style={{
              background: state.background.value,
              filter:
                state.backgroundBlur > 0
                  ? `blur(${state.backgroundBlur}px)`
                  : undefined,
              inset:
                state.backgroundBlur > 0 ? `-${state.backgroundBlur}px` : 0,
            }}
          />
          {state.backgroundTintOpacity > 0 && (
            <div
              className="absolute inset-0 pointer-events-none"
              style={{
                backgroundColor: state.backgroundTintColor,
                opacity: state.backgroundTintOpacity,
              }}
            />
          )}
          <WindowStackComponent
            state={state}
            canvasZoom={canvasZoom}
            hideHandles={readout === "tilt" || readout === "scale"}
            onScreenPan={(x, y) =>
              setState((prev) =>
                prev.framing.x === x && prev.framing.y === y
                  ? prev
                  : { ...prev, framing: { ...prev.framing, x, y } },
              )
            }
            onScreenPanEnd={() => {
              if (gesture.current?.kind !== "pinch") commit((prev) => prev);
            }}
            onAddScreenshot={openScreenshotPicker}
            shadowString={shadowString}
            showHandles={showHandles}
            onScaleStart={(e: React.PointerEvent<HTMLDivElement>) => {
              if (!e.isPrimary || e.button !== 0) return;
              e.preventDefault();
              e.stopPropagation();
              e.currentTarget.setPointerCapture(e.pointerId);
              const container = (e.target as HTMLElement).closest(
                "[data-transform-container]",
              );
              if (container) {
                const rect = container.getBoundingClientRect();
                const centerX = rect.left + rect.width / 2;
                const centerY = rect.top + rect.height / 2;
                const dx = e.clientX - centerX;
                const dy = e.clientY - centerY;
                const initialDistance = Math.sqrt(dx * dx + dy * dy);
                gesture.current = {
                  kind: "scale",
                  pointerId: e.pointerId,
                  centerX,
                  centerY,
                  initialDistance,
                  initialScale: state.scale,
                };
              }
              document.body.style.cursor = "nwse-resize";
            }}
            onRotateStart={(e: React.PointerEvent<HTMLDivElement>) => {
              if (!e.isPrimary || e.button !== 0) return;
              e.preventDefault();
              e.stopPropagation();
              e.currentTarget.setPointerCapture(e.pointerId);
              setReadout("rotation");
              const container = (e.target as HTMLElement).closest(
                "[data-transform-container]",
              );
              if (container) {
                const rect = container.getBoundingClientRect();
                const centerX = rect.left + rect.width / 2;
                const centerY = rect.top + rect.height / 2;
                const dx = e.clientX - centerX;
                const dy = e.clientY - centerY;
                const initialAngle = Math.atan2(dy, dx) * (180 / Math.PI);
                gesture.current = {
                  kind: "rotation",
                  pointerId: e.pointerId,
                  centerX,
                  centerY,
                  initialAngle,
                  initialRotation: state.rotation,
                };
              }
              document.body.style.cursor = "grabbing";
            }}
            on3DRotateStart={(e: React.PointerEvent<HTMLDivElement>) => {
              if (!e.isPrimary || e.button !== 0) return;
              e.preventDefault();
              e.stopPropagation();
              e.currentTarget.setPointerCapture(e.pointerId);
              setReadout("tilt");
              gesture.current = {
                kind: "tilt",
                pointerId: e.pointerId,
                x: e.clientX,
                y: e.clientY,
                initialRotateX: state.rotateX,
                initialRotateY: state.rotateY,
              };
              document.body.style.cursor = "grabbing";
            }}
          />

          {(showGuides.x || showGuides.y) && (
            <svg
              aria-hidden="true"
              data-export-ignore="true"
              className="absolute inset-0 w-full h-full pointer-events-none z-50 overflow-visible"
              preserveAspectRatio="none"
            >
              {showGuides.x && (
                <line
                  x1="50%"
                  y1="0"
                  x2="50%"
                  y2="100%"
                  stroke="#ff3b3b"
                  strokeWidth="1"
                  vectorEffect="non-scaling-stroke"
                />
              )}
              {showGuides.y && (
                <line
                  x1="0"
                  y1="50%"
                  x2="100%"
                  y2="50%"
                  stroke="#ff3b3b"
                  strokeWidth="1"
                  vectorEffect="non-scaling-stroke"
                />
              )}
            </svg>
          )}
        </div>
      )}
    </>
  );

  const renderTabButton = (
    tab: (typeof tabs)[0],
    layout: "sidebar" | "bottom",
  ) => {
    const Icon = tab.icon;
    const isActive = activeTab === tab.id;

    if (layout === "sidebar") {
      return (
        <button
          type="button"
          key={tab.id}
          onClick={() => handleTabClick(tab.id)}
          className={`flex flex-col items-center gap-1.5 px-2 py-3.5 rounded-xl transition-all w-full ${
            isActive
              ? "bg-accent text-accent-foreground"
              : "text-muted-foreground hover:text-foreground hover:bg-accent/50"
          }`}
        >
          <Icon className="w-5 h-5" />
          <span className="text-[10px] font-medium leading-tight">
            {tab.label}
          </span>
        </button>
      );
    }

    return (
      <button
        type="button"
        key={tab.id}
        onClick={() => handleTabClick(tab.id)}
        className={`flex flex-col items-center gap-1.5 px-2 py-2.5 rounded-lg transition-all ${
          isActive
            ? "bg-accent text-accent-foreground"
            : "text-muted-foreground hover:text-foreground hover:bg-accent/50"
        }`}
      >
        <Icon className="w-4 h-4" />
        <span className="text-xs font-medium">{tab.label}</span>
      </button>
    );
  };

  return (
    <>
      <EditorTooltip />
      <div className="h-screen bg-background/80 backdrop-blur-sm text-foreground flex flex-col">
        <header className="relative z-20 border-b border-border/50 bg-background/30 backdrop-blur-md shadow-sm flex-shrink-0">
          <div className="px-1.5 sm:px-6 py-2 flex items-center justify-between">
            <a
              href="/about"
              target="_blank"
              rel="noopener noreferrer"
              aria-label="About Screen Pastel (opens in a new tab)"
              className="flex items-center gap-2 rounded focus-visible:ring-2 focus-visible:ring-ring"
            >
              {/* biome-ignore lint/performance/noImgElement: Local favicon shared with the About header. */}
              <img
                src="/favicon.ico"
                alt=""
                width={24}
                height={24}
                className="w-5 h-5 sm:w-6 sm:h-6"
              />
              <h1 className="text-[10px] sm:text-[11px] font-bold leading-none flex flex-col uppercase tracking-wider">
                <span>Screen</span>
                <span className="text-primary">Pastel</span>
              </h1>
            </a>

            <div className="flex items-center gap-0.5 sm:gap-2 max-sm:[&>button]:size-8 max-sm:[&>button]:p-0">
              <About />
              <div className="h-4 w-px bg-border mx-0.5 sm:mx-1" />
              <Button
                variant="ghost"
                onClick={undo}
                disabled={!canUndo}
                className="text-muted-foreground hover:text-foreground hover:bg-accent disabled:text-muted-foreground/40 px-1 sm:px-2"
                aria-label="Undo"
                data-tooltip=""
                data-shortcut="Ctrl+Z"
              >
                <Undo2 className="w-4 h-4" />
              </Button>
              <Button
                variant="ghost"
                onClick={redo}
                disabled={!canRedo}
                className="text-muted-foreground hover:text-foreground hover:bg-accent disabled:text-muted-foreground/40 px-1 sm:px-2"
                aria-label="Redo"
                data-tooltip=""
                data-shortcut="Ctrl+Shift+Z"
              >
                <Redo2 className="w-4 h-4" />
              </Button>
              <div className="h-4 w-px bg-border mx-0.5 sm:mx-1" />
              <input
                ref={fileInputRef}
                type="file"
                accept="image/*"
                onChange={handleImageUpload}
                className="hidden"
              />
              <Button
                variant="ghost"
                onClick={openScreenshotPicker}
                aria-label={
                  state.image ? "Replace screenshot" : "Upload screenshot"
                }
                className="text-muted-foreground hover:text-foreground hover:bg-accent px-1 sm:px-3"
              >
                {state.image ? <Replace /> : <Upload />}
                <span className="hidden sm:inline">
                  {state.image ? "Replace" : "Upload"}
                </span>
              </Button>
              {hasCanvas && (
                <Button
                  variant="ghost"
                  size="icon"
                  className="w-7 sm:w-9 text-muted-foreground hover:text-destructive"
                  data-tooltip=""
                  aria-label={state.image ? "Remove screenshot" : "Start over"}
                  onClick={
                    state.image
                      ? removeScreenshot
                      : () => setShowConfirmDialog(true)
                  }
                >
                  {state.image ? <Trash2 /> : <RotateCcw />}
                </Button>
              )}
              <Button
                variant="ghost"
                onClick={copyImage}
                aria-label="Copy image"
                disabled={!state.image || isCopying || isExporting}
                className="text-muted-foreground hover:text-foreground hover:bg-accent disabled:text-muted-foreground px-1 sm:px-3"
              >
                {isCopying ? (
                  <Loader2 className="w-4 h-4 animate-spin" />
                ) : copyMessage === "Copied!" ? (
                  <Check className="w-4 h-4" />
                ) : copyMessage === "Failed!" ? (
                  <AlertTriangle className="w-4 h-4 text-red-500" />
                ) : (
                  <Copy className="w-4 h-4" />
                )}
                <span className="hidden sm:inline">
                  {copyMessage || "Copy"}
                </span>
              </Button>
              <Button
                onClick={exportImage}
                aria-label="Export"
                disabled={!state.image || isExporting || isCopying}
                className="bg-primary text-primary-foreground hover:bg-primary/90 disabled:bg-muted disabled:text-muted-foreground px-1.5 sm:px-3"
              >
                {isExporting ? (
                  <Loader2 className="w-4 h-4 animate-spin" />
                ) : (
                  <Download className="w-4 h-4" />
                )}
                <span className="hidden sm:inline">
                  {isExporting ? "Exporting..." : "Export"}
                </span>
              </Button>
            </div>
          </div>
        </header>
        {(uploadError || (exportError && state.image)) && (
          <div
            role="alert"
            className="flex items-center justify-center gap-3 border-b bg-background px-4 py-2 text-sm"
          >
            <AlertTriangle className="size-4 shrink-0" />
            {uploadError
              ? "Couldn’t open this image. Try a different file."
              : "Export failed. Try again or reduce the canvas size."}
            <Button
              variant="ghost"
              size="sm"
              onClick={() => {
                setExportError(false);
                setUploadError(false);
              }}
            >
              Dismiss
            </Button>
          </div>
        )}

        <div className="hidden md:flex flex-1 overflow-hidden">
          <aside className="relative z-10 flex flex-shrink-0 border-r border-border/50 bg-background/30 backdrop-blur-md h-full">
            <div className="flex w-[72px] flex-col border-r border-border/30">
              <nav className="flex flex-1 flex-col gap-0.5 overflow-y-auto p-1.5">
                {tabs.map((tab) => renderTabButton(tab, "sidebar"))}
              </nav>

              <div className="border-t border-border/30 p-1.5">
                <button
                  type="button"
                  data-tooltip=""
                  aria-label={sidebarLabel}
                  aria-controls="desktop-inspector"
                  aria-expanded={!!activeTab}
                  onClick={() => handleTabClick(sidebarTab)}
                  className="flex w-full flex-col items-center gap-1.5 rounded-xl px-2 py-3.5 text-muted-foreground transition-all hover:bg-accent/50 hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                >
                  <ChevronsLeft
                    className={`size-5 motion-safe:transition-transform motion-safe:duration-200 ${activeTab ? "" : "rotate-180"}`}
                  />
                  <span className="text-[10px] font-medium leading-tight">
                    {activeTab ? "Hide" : "Show"}
                  </span>
                </button>
              </div>
            </div>

            <div
              id="desktop-inspector"
              inert={!activeTab}
              className={`relative overflow-hidden motion-safe:transition-[width,opacity,visibility] motion-safe:duration-200 motion-safe:ease-out ${activeTab ? "w-[300px] opacity-100" : "invisible w-0 opacity-0"}`}
            >
              <div
                key={sidebarTab}
                className="absolute inset-y-0 right-0 w-[300px] overflow-y-auto sidebar-scroll select-none"
              >
                <div className="p-4">
                  <h2 className="mb-4 text-base font-semibold text-foreground">
                    {tabs.find((t) => t.id === sidebarTab)?.label}
                  </h2>
                  {renderTabContent(sidebarTab)}
                </div>
              </div>
            </div>
          </aside>

          <main className="flex-1 p-8 flex items-center justify-center bg-background/50 backdrop-blur-sm relative overflow-hidden">
            <FloatingToolbar
              readout={readout}
              state={state}
              commit={commit}
              setShowCropTool={setShowCropTool}
            />
            <div
              className={
                hasCanvas ? "origin-center shrink-0" : "min-w-0 max-w-full"
              }
              style={{
                transform: hasCanvas ? `scale(${canvasZoom})` : "none",
              }}
            >
              {renderCanvas(desktopCanvasRef)}
            </div>

            <div className="absolute bottom-6 right-6 z-50 flex items-center gap-3 bg-background/80 backdrop-blur-md px-4 py-2 rounded-full border border-border/50 shadow-lg select-none">
              <button
                type="button"
                onClick={() => updateManualZoom((z) => Math.max(0.1, z - 0.1))}
                className="text-muted-foreground hover:text-foreground transition-colors"
                aria-label="Zoom out"
                data-shortcut="−"
                data-tooltip=""
              >
                <Minus className="w-4 h-4" />
              </button>
              <Slider
                value={[canvasZoom * 100]}
                onValueChange={(val) => updateManualZoom(val[0] / 100)}
                min={10}
                max={300}
                step={1}
                className="w-24"
              />
              <button
                type="button"
                onClick={() => updateManualZoom((z) => Math.min(3, z + 0.1))}
                className="text-muted-foreground hover:text-foreground transition-colors"
                aria-label="Zoom in"
                data-shortcut="+"
                data-tooltip=""
              >
                <Plus className="w-4 h-4" />
              </button>
              <button
                type="button"
                className="text-xs font-medium w-10 text-right cursor-pointer hover:text-primary transition-colors"
                onClick={() => updateManualZoom(1)}
                aria-label="Reset zoom"
                data-tooltip=""
              >
                {Math.round(canvasZoom * 100)}%
              </button>
            </div>
          </main>
        </div>

        <main className="md:hidden flex-1 p-2 pb-36 flex items-center justify-center bg-background/50 backdrop-blur-sm relative overflow-hidden">
          <FloatingToolbar
            readout={readout}
            state={state}
            commit={commit}
            setShowCropTool={setShowCropTool}
          />
          <div
            className={
              hasCanvas ? "origin-center shrink-0" : "w-full max-w-sm min-w-0"
            }
            style={{
              transform: hasCanvas ? `scale(${canvasZoom})` : "none",
            }}
          >
            {renderCanvas(mobileCanvasRef)}
          </div>

          <div className="absolute top-4 right-4 z-50 flex items-center gap-2 bg-background/80 backdrop-blur-md px-3 py-1.5 rounded-full border border-border/50 shadow-lg select-none">
            <button
              type="button"
              onClick={() => updateManualZoom((z) => Math.max(0.1, z - 0.1))}
              className="text-muted-foreground hover:text-foreground"
              aria-label="Zoom out"
            >
              <Minus className="w-3 h-3" />
            </button>
            <button
              type="button"
              aria-label="Reset zoom"
              className="text-xs font-medium w-9 text-center cursor-pointer hover:text-primary transition-colors"
              onClick={() => updateManualZoom(1)}
            >
              {Math.round(canvasZoom * 100)}%
            </button>
            <button
              type="button"
              onClick={() => updateManualZoom((z) => Math.min(3, z + 0.1))}
              className="text-muted-foreground hover:text-foreground"
              aria-label="Zoom in"
            >
              <Plus className="w-3 h-3" />
            </button>
          </div>
        </main>
        <div
          className="md:hidden fixed inset-0 z-10"
          aria-hidden="true"
          style={{
            pointerEvents: activeTab && panelDragOffset === 0 ? "auto" : "none",
          }}
          onPointerDown={() => setActiveTab(null)}
        />
      </div>

      <div
        className="md:hidden fixed bottom-0 left-0 right-0 z-20 border-t border-border/30 bg-background backdrop-blur-xl shadow-2xl shadow-black/20 mobile-controls-container rounded-t-xl"
        style={{
          transform: `translateY(${Math.max(0, panelDragOffset)}px)`,
          transition:
            panelDragOffset > 0
              ? "none"
              : "transform 0.35s cubic-bezier(0.32,0.72,0,1)",
        }}
      >
        {/* Drag handle */}
        <div
          className="w-full flex justify-center py-2.5 touch-none select-none cursor-grab active:cursor-grabbing mobile-drag-handle"
          onPointerDown={(e) => {
            e.preventDefault();
            e.currentTarget.setPointerCapture(e.pointerId);
            panelDragState.current = {
              startY: e.clientY,
              startOpen: !!activeTab,
              velocity: 0,
              lastY: e.clientY,
              lastTime: Date.now(),
            };
            setPanelDragOffset(0);
          }}
          onPointerMove={(e) => {
            if (!panelDragState.current) return;
            const now = Date.now();
            const dt = now - panelDragState.current.lastTime;
            if (dt > 0) {
              panelDragState.current.velocity =
                (e.clientY - panelDragState.current.lastY) / dt;
            }
            panelDragState.current.lastY = e.clientY;
            panelDragState.current.lastTime = now;
            setPanelDragOffset(
              Math.max(0, e.clientY - panelDragState.current.startY),
            );
          }}
          onPointerUp={(e) => {
            if (!panelDragState.current) return;
            const delta = e.clientY - panelDragState.current.startY;
            const velocity = panelDragState.current.velocity;
            const wasOpen = panelDragState.current.startOpen;
            panelDragState.current = null;
            setPanelDragOffset(0);

            if (wasOpen && (delta > 80 || velocity > 0.5)) {
              setActiveTab(null);
            } else if (!wasOpen && (delta < -80 || velocity < -0.5)) {
              setActiveTab("background");
            }
          }}
          onPointerCancel={() => {
            panelDragState.current = null;
            setPanelDragOffset(0);
          }}
        >
          <div
            className={`h-1.5 rounded-full transition-all duration-200 ${
              activeTab && panelDragOffset <= 20
                ? "w-12 bg-muted-foreground/50"
                : "w-8 bg-muted-foreground/30"
            }`}
          />
        </div>

        <div
          className={`transition-all duration-300 ease-in-out overflow-hidden ${
            activeTab ? "max-h-[60vh] opacity-100" : "max-h-0 opacity-0"
          } ${!mounted ? "max-md:max-h-0 max-md:opacity-0" : ""}`}
        >
          <div
            key={activeTab ?? "none"}
            className="px-4 pb-3 max-h-[50vh] overflow-y-auto sidebar-scroll select-none mobile-controls-content"
          >
            {activeTab && renderTabContent(activeTab)}
          </div>
        </div>

        <div
          className={`flex items-center justify-around gap-0 px-1 py-2 mobile-tabs-container transition-colors ${
            activeTab ? "border-t border-border/50" : ""
          }`}
        >
          {tabs.map((tab) => renderTabButton(tab, "bottom"))}
        </div>
      </div>

      {showCropTool && state.image && (
        <CropTool
          imageSrc={state.originalImage ?? state.image.src}
          initialCropRegion={state.cropRegion ?? null}
          deviceFrameType={state.frame.type}
          deviceOrientation={state.deviceOrientation}
          onApply={(croppedImage, cropRegion) => {
            commit((prev) => ({
              ...prev,
              originalImage: prev.originalImage ?? prev.image?.src,
              image: croppedImage,
              cropRegion,
            }));
            setShowCropTool(false);
          }}
          onCancel={() => setShowCropTool(false)}
        />
      )}

      <Dialog open={showConfirmDialog} onOpenChange={setShowConfirmDialog}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Start over?</DialogTitle>
            <DialogDescription>
              This clears the mockup, canvas settings and undo history. You
              can’t undo this action.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button
              variant="outline"
              onClick={() => setShowConfirmDialog(false)}
            >
              Cancel
            </Button>
            <Button
              onClick={() => {
                pendingUpload.current?.abort();
                pendingUpload.current = null;
                setUploadError(false);
                resetHistory(INITIAL_STATE);
                setShowConfirmDialog(false);
              }}
            >
              Start over
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
}
