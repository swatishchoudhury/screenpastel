import type { DeviceFinish } from "./types";

export interface FinishStyle {
  shellBg: string;
  borderColor: string;
  insetShadow: string;
  buttonBg: string;
  baseBg: string;
  chinBg: string;
  edgeRgb: [number, number, number];
}

function hexToRgb(hex: string): [number, number, number] {
  const clean = hex.replace("#", "");
  return [
    Number.parseInt(clean.slice(0, 2), 16),
    Number.parseInt(clean.slice(2, 4), 16),
    Number.parseInt(clean.slice(4, 6), 16),
  ];
}

function mixHex(hex: string, target: number, amount: number): string {
  const [r, g, b] = hexToRgb(hex);
  const clamp = (v: number) => Math.max(0, Math.min(255, Math.round(v)));
  return `rgb(${clamp(r + (target - r) * amount)} ${clamp(g + (target - g) * amount)} ${clamp(b + (target - b) * amount)})`;
}

function createFinish(
  hex: string,
  options?: {
    shellBg?: string;
    isLight?: boolean;
    matteStrap?: boolean;
    glossy?: boolean;
  },
): FinishStyle {
  const [r, g, b] = hexToRgb(hex);
  const isLight = options?.isLight ?? r * 0.299 + g * 0.587 + b * 0.114 > 155;
  const hi = mixHex(hex, 255, isLight ? 0.55 : options?.glossy ? 0.28 : 0.22);
  const midHi = mixHex(hex, 255, isLight ? 0.28 : 0.12);
  const midLo = mixHex(hex, 0, isLight ? 0.12 : 0.16);
  const bounce = mixHex(hex, 255, isLight ? 0.34 : 0.14);
  const lo = mixHex(hex, 0, isLight ? 0.22 : 0.32);

  const shellBg =
    options?.shellBg ??
    `linear-gradient(135deg, ${hi} 0%, ${midHi} 22%, ${hex} 48%, ${midLo} 72%, ${bounce} 88%, ${lo} 100%)`;

  return {
    shellBg,
    borderColor: isLight ? "rgb(255 255 255 / 0.72)" : "rgb(255 255 255 / 0.2)",
    insetShadow: isLight
      ? "inset 0 1px 0 rgb(255 255 255 / 0.6)"
      : "inset 0 1px 0 rgb(255 255 255 / 0.18)",
    buttonBg: `linear-gradient(180deg, ${midHi} 0%, ${hex} 52%, ${midLo} 100%)`,
    baseBg: options?.matteStrap
      ? `linear-gradient(180deg, ${mixHex(hex, 0, 0.08)} 0%, ${mixHex(hex, 0, 0.18)} 100%)`
      : `linear-gradient(180deg, ${midHi} 0%, ${hex} 58%, ${lo} 100%)`,
    chinBg: `linear-gradient(180deg, ${mixHex(hex, 255, 0.42)} 0%, ${mixHex(hex, 255, 0.24)} 100%)`,
    edgeRgb: [r, g, b],
  };
}

const FINISH_STYLES: Record<DeviceFinish, FinishStyle> = {
  midnight: createFinish("#171A21", {
    shellBg:
      "linear-gradient(135deg, #3A414E 0%, #262C36 20%, #171A21 50%, #252B35 80%, #101218 100%)",
  }),
  graphite: createFinish("#373B43", { glossy: true }),
  titanium: createFinish("#948F86", {
    shellBg:
      "linear-gradient(135deg, #C4BFB6 0%, #A8A39A 18%, #948F86 40%, #827D75 65%, #A6A198 85%, #77736B 100%)",
    isLight: false,
  }),
  "black-titanium": createFinish("#343331", {
    shellBg:
      "linear-gradient(135deg, #53524F 0%, #3C3B38 25%, #292826 55%, #41403D 80%, #242321 100%)",
  }),
  "white-titanium": createFinish("#E6E5E0", { isLight: true }),
  "blue-titanium": createFinish("#454D5A"),
  "desert-titanium": createFinish("#C6AC96", {
    shellBg:
      "linear-gradient(135deg, #E5D3C1 0%, #D2BBA5 25%, #C6AC96 50%, #AF947D 75%, #D8C0AA 90%, #A88C74 100%)",
    isLight: true,
  }),
  silver: createFinish("#D4D8DF", {
    shellBg:
      "linear-gradient(135deg, #F2F4F7 0%, #DFE2E7 20%, #C8CDD4 45%, #B6BBC4 70%, #DDE0E5 90%, #A5ABB4 100%)",
    isLight: true,
  }),
  starlight: createFinish("#E5DED0", { isLight: true }),
  gold: createFinish("#D5BEA0", { isLight: true, glossy: true }),
  "deep-purple": createFinish("#594F63"),
  burgundy: createFinish("#633643"),
  "sierra-blue": createFinish("#A7BED5", { isLight: true }),
  "alpine-green": createFinish("#576C59"),
  ultramarine: createFinish("#7888DF", { isLight: false }),
  teal: createFinish("#80B6B5", { isLight: true }),
  pink: createFinish("#EBBAD2", { isLight: true }),
  red: createFinish("#C92C38", { glossy: true }),

  obsidian: createFinish("#242527", {
    shellBg:
      "linear-gradient(135deg, #494B4E 0%, #303235 25%, #242527 50%, #36383B 80%, #18191B 100%)",
  }),
  porcelain: createFinish("#E8E5DC", {
    shellBg:
      "linear-gradient(135deg, #FAF8F2 0%, #F0EDE5 25%, #E8E5DC 50%, #CECABF 75%, #F2EFE7 90%, #C2BEB4 100%)",
    isLight: true,
  }),
  hazel: createFinish("#858B81", {
    shellBg:
      "linear-gradient(135deg, #B1B6AA 0%, #989E92 25%, #858B81 50%, #747B70 75%, #A0A69B 90%, #686E64 100%)",
    isLight: false,
  }),
  "rose-quartz": createFinish("#E6BBC5", { isLight: true }),
  wintergreen: createFinish("#B9D8C0", { isLight: true }),
  peony: createFinish("#E5789C", { isLight: false }),
  bay: createFinish("#82A9D9", { isLight: false }),
  mint: createFinish("#B8DBCE", { isLight: true }),
  moonstone: createFinish("#828B9E", { isLight: false }),
  jade: createFinish("#A5B59A", { isLight: true }),
  indigo: createFinish("#646CBB", { isLight: false }),
  frost: createFinish("#D0DBE7", { isLight: true }),
  lemongrass: createFinish("#D6D7A0", { isLight: true }),
  snow: createFinish("#F1F0EB", { isLight: true }),
  coral: createFinish("#ED8D7D", { isLight: false }),

  "space-grey": createFinish("#73777F", { isLight: false }),
  "space-black": createFinish("#2C2E33", { isLight: false }),
  blue: createFinish("#8BAFD4", { isLight: true }),
  purple: createFinish("#BEB4CF", { isLight: true }),
  yellow: createFinish("#E3C772", { isLight: true }),
  "sky-blue": createFinish("#B8CCD8", { isLight: true }),
  "rose-gold": createFinish("#DFBEB1", { isLight: true }),
  green: createFinish("#8DC0A8", { isLight: true }),
  orange: createFinish("#E59672", { isLight: true }),

  "jet-black": createFinish("#121316", { glossy: true, matteStrap: true }),
  "slate-titanium": createFinish("#5A5E65", { glossy: true }),
  "gold-titanium": createFinish("#D2B893", { isLight: true, glossy: true }),
};

export { FINISH_STYLES };
