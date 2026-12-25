import backgroundsData from "./backgrounds.json";
import type {
  Background,
  DeviceFinish,
  DeviceOrientation,
  WindowFrame,
} from "./types";

const FRAMES: WindowFrame[] = [
  { id: "none", name: "None", type: "none" },
  { id: "macos", name: "macOS", type: "macos" },
  { id: "macos-unified", name: "macOS Unified", type: "macos-unified" },
  { id: "windows", name: "Windows 11", type: "windows" },
  { id: "browser", name: "Browser", type: "browser" },
  { id: "device-iphone", name: "iPhone", type: "device-iphone" },
  { id: "device-pixel", name: "Pixel", type: "device-pixel" },
  { id: "device-ipad", name: "iPad", type: "device-ipad" },
  { id: "device-macbook", name: "MacBook", type: "device-macbook" },
  { id: "device-imac", name: "iMac", type: "device-imac" },
  { id: "device-watch", name: "Apple Watch", type: "device-watch" },
];

type DeviceFrameType = Extract<WindowFrame["type"], `device-${string}`>;

function isDeviceFrame(type: string): type is DeviceFrameType {
  return type.startsWith("device-");
}

const DEVICE_SCREEN_RATIOS: Record<DeviceFrameType, number> = {
  "device-iphone": 9 / 19.5,
  "device-pixel": 9 / 20,
  "device-ipad": 3 / 4,
  "device-macbook": 16 / 10,
  "device-imac": 16 / 9,
  "device-watch": 5 / 6,
};

function getDeviceScreenRatio(
  type: string,
  orientation: DeviceOrientation = "portrait",
): number | null {
  if (!isDeviceFrame(type)) return null;
  const base = DEVICE_SCREEN_RATIOS[type];
  const supportsOrientation =
    type === "device-iphone" ||
    type === "device-pixel" ||
    type === "device-ipad";
  if (supportsOrientation && orientation === "landscape") {
    return 1 / base;
  }
  return base;
}

interface DeviceFinishOption {
  value: DeviceFinish;
  label: string;
  swatch: string;
}

const DEVICE_FINISH_OPTIONS: Record<DeviceFrameType, DeviceFinishOption[]> = {
  "device-iphone": [
    { value: "midnight", label: "Midnight", swatch: "#171A21" },
    { value: "graphite", label: "Graphite", swatch: "#373B43" },
    { value: "titanium", label: "Natural Titanium", swatch: "#948F86" },
    { value: "black-titanium", label: "Black Titanium", swatch: "#343331" },
    { value: "white-titanium", label: "White Titanium", swatch: "#E6E5E0" },
    { value: "blue-titanium", label: "Blue Titanium", swatch: "#454D5A" },
    { value: "desert-titanium", label: "Desert Titanium", swatch: "#C6AC96" },
    { value: "silver", label: "Silver", swatch: "#D4D8DF" },
    { value: "starlight", label: "Starlight", swatch: "#E5DED0" },
    { value: "gold", label: "Gold", swatch: "#D5BEA0" },
    { value: "deep-purple", label: "Deep Purple", swatch: "#594F63" },
    { value: "burgundy", label: "Burgundy", swatch: "#633643" },
    { value: "sierra-blue", label: "Sierra Blue", swatch: "#A7BED5" },
    { value: "alpine-green", label: "Alpine Green", swatch: "#576C59" },
    { value: "ultramarine", label: "Ultramarine", swatch: "#7888DF" },
    { value: "teal", label: "Teal", swatch: "#80B6B5" },
    { value: "pink", label: "Pink", swatch: "#EBBAD2" },
    { value: "red", label: "Red", swatch: "#C92C38" },
  ],
  "device-pixel": [
    { value: "obsidian", label: "Obsidian", swatch: "#242527" },
    { value: "porcelain", label: "Porcelain", swatch: "#E8E5DC" },
    { value: "hazel", label: "Hazel", swatch: "#858B81" },
    { value: "rose-quartz", label: "Rose Quartz", swatch: "#E6BBC5" },
    { value: "wintergreen", label: "Wintergreen", swatch: "#B9D8C0" },
    { value: "peony", label: "Peony", swatch: "#E5789C" },
    { value: "bay", label: "Bay", swatch: "#82A9D9" },
    { value: "mint", label: "Mint", swatch: "#B8DBCE" },
    { value: "moonstone", label: "Moonstone", swatch: "#828B9E" },
    { value: "jade", label: "Jade", swatch: "#A5B59A" },
    { value: "indigo", label: "Indigo", swatch: "#646CBB" },
    { value: "frost", label: "Frost", swatch: "#D0DBE7" },
    { value: "lemongrass", label: "Lemongrass", swatch: "#D6D7A0" },
    { value: "snow", label: "Snow", swatch: "#F1F0EB" },
    { value: "coral", label: "Coral", swatch: "#ED8D7D" },
  ],
  "device-ipad": [
    { value: "silver", label: "Silver", swatch: "#D4D8DF" },
    { value: "space-grey", label: "Space Grey", swatch: "#73777F" },
    { value: "space-black", label: "Space Black", swatch: "#2C2E33" },
    { value: "starlight", label: "Starlight", swatch: "#E5DED0" },
    { value: "blue", label: "Blue", swatch: "#8BAFD4" },
    { value: "purple", label: "Purple", swatch: "#BEB4CF" },
    { value: "pink", label: "Pink", swatch: "#E8B7C2" },
    { value: "yellow", label: "Yellow", swatch: "#E6D286" },
    { value: "sky-blue", label: "Sky Blue", swatch: "#B8CCD8" },
  ],
  "device-macbook": [
    { value: "silver", label: "Silver", swatch: "#D4D8DF" },
    { value: "space-grey", label: "Space Grey", swatch: "#73777F" },
    { value: "space-black", label: "Space Black", swatch: "#2C2E33" },
    { value: "midnight", label: "Midnight", swatch: "#171A21" },
    { value: "starlight", label: "Starlight", swatch: "#E5DED0" },
    { value: "sky-blue", label: "Sky Blue", swatch: "#B8CCD8" },
    { value: "gold", label: "Gold", swatch: "#D5BEA0" },
    { value: "rose-gold", label: "Rose Gold", swatch: "#DFBEB1" },
  ],
  "device-imac": [
    { value: "silver", label: "Silver", swatch: "#D4D8DF" },
    { value: "blue", label: "Blue", swatch: "#8BAFD4" },
    { value: "green", label: "Green", swatch: "#8DC0A8" },
    { value: "pink", label: "Pink", swatch: "#E39EAA" },
    { value: "purple", label: "Purple", swatch: "#A99DD1" },
    { value: "yellow", label: "Yellow", swatch: "#E3C772" },
    { value: "orange", label: "Orange", swatch: "#E59672" },
  ],
  "device-watch": [
    { value: "midnight", label: "Midnight", swatch: "#171A21" },
    { value: "starlight", label: "Starlight", swatch: "#E5DED0" },
    { value: "silver", label: "Silver", swatch: "#D4D8DF" },
    { value: "jet-black", label: "Jet Black", swatch: "#121316" },
    { value: "space-grey", label: "Space Grey", swatch: "#73777F" },
    { value: "titanium", label: "Natural Titanium", swatch: "#948F86" },
    { value: "black-titanium", label: "Black Titanium", swatch: "#343331" },
    { value: "slate-titanium", label: "Slate Titanium", swatch: "#5A5E65" },
    { value: "gold-titanium", label: "Gold Titanium", swatch: "#D2B893" },
    { value: "rose-gold", label: "Rose Gold", swatch: "#DFBEB1" },
    { value: "blue", label: "Blue", swatch: "#6889B3" },
    { value: "green", label: "Green", swatch: "#5E7B64" },
    { value: "red", label: "Red", swatch: "#C92C38" },
  ],
};

const BACKGROUNDS: Background[] = backgroundsData as Background[];

export {
  FRAMES,
  BACKGROUNDS,
  DEVICE_FINISH_OPTIONS,
  getDeviceScreenRatio,
  isDeviceFrame,
};
export type { DeviceFinishOption, DeviceFrameType };
