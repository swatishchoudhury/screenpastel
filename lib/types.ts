import type { CanvasSize } from "./canvas";
import type { Screenshot } from "./screenshot";

interface WindowFrame {
  id: string;
  name: string;
  type:
    | "macos"
    | "windows"
    | "browser"
    | "none"
    | "macos-unified"
    | "device-iphone"
    | "device-pixel"
    | "device-ipad"
    | "device-macbook"
    | "device-imac"
    | "device-watch";
}

type DeviceFinish =
  | "midnight"
  | "graphite"
  | "titanium"
  | "silver"
  | "starlight"
  | "black-titanium"
  | "white-titanium"
  | "blue-titanium"
  | "desert-titanium"
  | "gold"
  | "deep-purple"
  | "burgundy"
  | "sierra-blue"
  | "alpine-green"
  | "ultramarine"
  | "teal"
  | "pink"
  | "red"
  | "obsidian"
  | "porcelain"
  | "hazel"
  | "rose-quartz"
  | "wintergreen"
  | "peony"
  | "bay"
  | "mint"
  | "moonstone"
  | "jade"
  | "indigo"
  | "frost"
  | "lemongrass"
  | "snow"
  | "coral"
  | "space-grey"
  | "space-black"
  | "blue"
  | "purple"
  | "yellow"
  | "sky-blue"
  | "rose-gold"
  | "green"
  | "orange"
  | "jet-black"
  | "slate-titanium"
  | "gold-titanium";
type DeviceOrientation = "portrait" | "landscape";

interface Background {
  id: string;
  name: string;
  type: "gradient" | "solid" | "image" | "transparent";
  value: string;
}

interface GradientStop {
  id: string;
  position: number;
  color: string;
  opacity: number;
}

interface GradientConfig {
  direction: number;
  stops: GradientStop[];
}

interface Theme {
  id: string;
  name: string;
  direction: number;
  stops: GradientStop[];
}

interface ShadowLayer {
  id: string;
  offsetX: number;
  offsetY: number;
  blur: number;
  spread: number;
  color: string;
  opacity: number;
  enabled: boolean;
}

interface StackConfig {
  enabled: boolean;
  count: number;
  offsetX: number;
  offsetY: number;
  scale: number;
  opacity: number;
  blur: number;
  effect: "default" | "silhouette";
}

interface CropRegion {
  x: number;
  y: number;
  width: number;
  height: number;
}

export interface ScreenFraming {
  fit: "fit" | "fill" | "stretch";
  zoom: number;
  x: number;
  y: number;
}

interface EditorState {
  image: Screenshot | null;
  originalImage?: string | null;
  cropRegion?: CropRegion | null;
  frame: WindowFrame;
  background: Background;
  shadows: ShadowLayer[];
  borderRadius: number;
  padding: number;
  scale: number;
  rotation: number;
  border: {
    width: number;
    color: string;
  };
  stack: StackConfig;
  frameDarkMode: boolean;
  deviceFinish: DeviceFinish;
  deviceOrientation: DeviceOrientation;
  watchBand: "open" | "closed";
  laptopScreenTilt: number;
  laptopLidRotation: number;
  laptopTiltTarget: "keyboard" | "lid";
  reflectionStrength: number;
  reflectionAngle: number;
  reflectionPosition: number;
  framing: ScreenFraming;
  gradient: GradientConfig;
  address: string;
  backgroundTintColor: string;
  backgroundTintOpacity: number;
  backgroundBlur: number;
  positionX: number;
  positionY: number;
  canvasSize: CanvasSize;
  artworkFitSize: CanvasSize | null;
  flipX: boolean;
  flipY: boolean;
  perspective: number;
  rotateX: number;
  rotateY: number;
  rotateZ: number;
}

export type {
  WindowFrame,
  CropRegion,
  DeviceFinish,
  DeviceOrientation,
  Background,
  GradientStop,
  GradientConfig,
  Theme,
  ShadowLayer,
  StackConfig,
  EditorState,
};
