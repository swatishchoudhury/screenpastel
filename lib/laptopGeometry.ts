import { projectArtworkPoint } from "./canvas";
import type { EditorState } from "./types";

const width = 460;
const deckDepth = 306;
const radians = Math.PI / 180;

export const LAPTOP = {
  width,
  lidHeight: deckDepth,
  lidThickness: 6,
  deckDepth,
  baseThickness: 8,
  keyPitch: 25,
  trackpadWidth: 174,
  trackpadHeight: 106,
} as const;

export const DEFAULT_HINGE = {
  laptopScreenTilt: 95,
  laptopLidRotation: 0,
};

type Key = string | [label: string, width: number];

// Key positions are in units of one square key pitch.
const rows: Key[][] = [
  [["esc", 2], ..."F1 F2 F3 F4 F5 F6 F7 F8 F9 F10 F11 F12 ◉".split(" ")],
  [..."`1234567890-=", ["delete", 2]],
  [["tab", 1.5], ..."QWERTYUIOP[]", ["\\", 1.5]],
  [["caps", 1.75], ..."ASDFGHJKL;'", ["return", 2.25]],
  [["shift", 2.25], ..."ZXCVBNM,./", ["shift", 2.75]],
  ["fn", "ctrl", "opt", ["cmd", 1.25], ["", 5.5], ["cmd", 1.25], "opt"],
];

export const LAPTOP_KEYS = rows
  .flatMap((row, y) => {
    let x = 0;
    return row.map((key) => {
      const [label, width] =
        typeof key === "string" ? ([key, 1] as const) : key;
      const position = { label, x, y, width, height: 1 };
      x += width;
      return position;
    });
  })
  .concat([
    { label: "←", x: 12, y: 5.5, width: 1, height: 0.5 },
    { label: "↑", x: 13, y: 5, width: 1, height: 0.5 },
    { label: "↓", x: 13, y: 5.5, width: 1, height: 0.5 },
    { label: "→", x: 14, y: 5.5, width: 1, height: 0.5 },
  ]);

export type LaptopView = {
  distance: number;
  lidRotation: number;
  deckRotation: number;
  deck: "keyboard" | "underside" | null;
  showLip: boolean;
};

type Pose = Pick<EditorState, "rotation" | "rotateX" | "rotateY" | "rotateZ">;

export function projectLaptopEdge(
  x: number,
  edge: "lid" | "hinge" | "front",
  view: LaptopView,
  pose: Pose,
) {
  const lid = edge === "lid";
  const angle = (lid ? view.lidRotation : view.deckRotation) * radians;
  const along = lid
    ? -LAPTOP.lidHeight
    : edge === "front"
      ? LAPTOP.deckDepth
      : 0;
  const depth = lid ? 0 : LAPTOP.baseThickness;
  const hingeY = (LAPTOP.lidHeight - LAPTOP.baseThickness) / 2;
  return projectArtworkPoint(
    x,
    hingeY + along * Math.cos(angle) + depth * Math.sin(angle),
    along * Math.sin(angle) - depth * Math.cos(angle),
    pose,
    view.distance,
  );
}

export function laptopHandleBounds(
  view: LaptopView,
  pose: Pose,
  hitSize: number,
) {
  const pair = (edge: "lid" | "hinge" | "front") =>
    [-LAPTOP.width / 2, LAPTOP.width / 2].map((x) =>
      projectLaptopEdge(x, edge, view, pose),
    );
  const lid = pair("lid");
  const front = pair("front");
  const dx = lid[1].x - lid[0].x;
  const dy = lid[1].y - lid[0].y;
  const width = Math.hypot(dx, dy);
  const clearsLid = front.every(
    ({ x, y }) => dx * (y - lid[0].y) - dy * (x - lid[0].x) >= hitSize * width,
  );
  const clearsTilt = [...lid, ...front].every(
    ({ x, y }) => Math.hypot(x, y) >= hitSize,
  );
  if (width >= hitSize && clearsLid && clearsTilt) return;
  return [...lid, ...pair("hinge"), ...front];
}

export function setLaptopTilt(state: EditorState, angle: number): EditorState {
  const delta = angle - state.laptopScreenTilt;
  if (!delta) return state;
  return {
    ...state,
    laptopScreenTilt: angle,
    laptopLidRotation:
      state.laptopLidRotation + (state.laptopTiltTarget === "lid" ? delta : 0),
  };
}

export function getLaptopView({
  perspective,
  rotateX,
  rotateY,
  rotateZ,
  laptopScreenTilt = DEFAULT_HINGE.laptopScreenTilt,
  laptopLidRotation: lidRotation = DEFAULT_HINGE.laptopLidRotation,
}: Pick<EditorState, "perspective" | "rotateX" | "rotateY" | "rotateZ"> & {
  laptopScreenTilt?: number;
  laptopLidRotation?: number;
}): LaptopView {
  const distance = perspective * 2.1;
  const deckRotation = 180 + lidRotation - laptopScreenTilt;
  const angle = deckRotation * radians;
  const pitch = rotateX * radians;
  const yaw = rotateY * radians;
  const roll = rotateZ * radians;

  const cameraY =
    distance *
    (Math.sin(pitch) * Math.cos(roll) +
      Math.cos(pitch) * Math.sin(yaw) * Math.sin(roll));
  const cameraZ = distance * Math.cos(pitch) * Math.cos(yaw);
  // Undo the hinge transform so the deck spans local y = 0..depth, z = 0..-thickness.
  const hingeY = (LAPTOP.lidHeight - LAPTOP.baseThickness) / 2;
  const alongDeck =
    (cameraY - hingeY) * Math.cos(angle) + cameraZ * Math.sin(angle);
  const aboveDeck =
    cameraZ * Math.cos(angle) - (cameraY - hingeY) * Math.sin(angle);
  return {
    distance,
    lidRotation,
    deckRotation,
    deck:
      aboveDeck > 0
        ? "keyboard"
        : aboveDeck < -LAPTOP.baseThickness
          ? "underside"
          : null,
    showLip: alongDeck > LAPTOP.deckDepth,
  };
}
