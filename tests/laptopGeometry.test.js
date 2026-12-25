import { expect, test } from "bun:test";
import {
  DEFAULT_HINGE,
  getLaptopView,
  laptopHandleBounds,
  projectLaptopEdge,
  setLaptopTilt,
} from "../lib/laptopGeometry";

const laptop = {
  ...DEFAULT_HINGE,
  laptopTiltTarget: "keyboard",
  perspective: 800,
  rotation: 0,
  rotateX: 0,
  rotateY: 0,
  rotateZ: 0,
};

test("the default opening is 95 degrees with the lid upright", () => {
  expect(getLaptopView(laptop)).toMatchObject({
    lidRotation: 0,
    deckRotation: 85,
  });
});

test("bottom resize handles follow the front lip past the hinge", () => {
  const view = getLaptopView(laptop);
  const front = projectLaptopEdge(230, "front", view, laptop);
  const hinge = projectLaptopEdge(230, "hinge", view, laptop);
  expect(front.x).toBeGreaterThan(hinge.x);
  expect(front.y).toBeGreaterThan(hinge.y);
  expect(projectLaptopEdge(-230, "front", view, laptop)).toEqual({
    x: -front.x,
    y: front.y,
  });
});

test("each handle pair moves with its own half of the MacBook", () => {
  const edge = (pose, part) =>
    projectLaptopEdge(230, part, getLaptopView(pose), pose);
  const keyboard = setLaptopTilt(laptop, 120);
  const lid = setLaptopTilt({ ...laptop, laptopTiltTarget: "lid" }, 120);
  expect(edge(keyboard, "front").y).toBeGreaterThan(edge(laptop, "front").y);
  expect(edge(keyboard, "lid")).toEqual(edge(laptop, "lid"));
  expect(edge(lid, "front")).toEqual(edge(laptop, "front"));
  expect(edge(lid, "lid").y).toBeGreaterThan(edge(laptop, "lid").y);
});

test("edge-on views use the whole laptop when the handle targets overlap", () => {
  const bounds = (rotateY) => {
    const pose = { ...laptop, rotateY };
    return laptopHandleBounds(getLaptopView(pose), pose, 40);
  };
  expect(bounds(0)).toBeUndefined();
  expect(bounds(45)).toBeUndefined();
  expect(bounds(90)).toHaveLength(6);
  expect(bounds(-90)).toHaveLength(6);
});

test("resize handles stay clear of the central tilt control", () => {
  const tilted = { ...laptop, rotateX: 26, rotateY: -37 };
  const view = getLaptopView(tilted);
  const front = projectLaptopEdge(230, "front", view, tilted);
  expect(Math.hypot(front.x, front.y)).toBeLessThan(40);
  expect(laptopHandleBounds(view, tilted, 40)).toHaveLength(6);
});

test("the keyboard gives way to the thin edge before the underside", () => {
  const deck = (rotateX) => getLaptopView({ ...laptop, rotateX }).deck;
  expect(deck(10)).toBe("keyboard");
  expect(deck(10.2)).toBeNull();
  expect(deck(10.5)).toBe("underside");
});

test("roll changes the visible deck face under combined pitch and yaw", () => {
  const pose = { ...laptop, rotateX: 25, rotateY: 25 };
  expect(getLaptopView({ ...pose, rotateZ: -45 }).deck).toBe("keyboard");
  expect(getLaptopView({ ...pose, rotateZ: 45 }).deck).toBe("underside");
});

test("keyboard adjustments keep the lid upright", () => {
  for (const angle of [75, 85, 95, 105, 120, 130]) {
    const view = getLaptopView(setLaptopTilt(laptop, angle));
    expect(view.lidRotation).toBe(0);
    expect(view.deckRotation).toBe(180 - angle);
  }
});

test("lid adjustments preserve the keyboard pose and visible faces", () => {
  const start = { ...laptop, laptopTiltTarget: "lid", rotateY: 32 };
  const view = getLaptopView(start);
  for (const angle of [75, 95, 130]) {
    const next = setLaptopTilt(start, angle);
    expect(getLaptopView(next)).toEqual({ ...view, lidRotation: angle - 95 });
    expect(setLaptopTilt(next, angle)).toBe(next);
  }
});

test("switching targets keeps the previous adjustment at the hinge", () => {
  const keyboard = setLaptopTilt(laptop, 105);
  const lid = setLaptopTilt({ ...keyboard, laptopTiltTarget: "lid" }, 120);
  expect(getLaptopView(lid)).toMatchObject({
    lidRotation: 15,
    deckRotation: 75,
  });
  const next = setLaptopTilt({ ...lid, laptopTiltTarget: "keyboard" }, 95);
  expect(getLaptopView(next)).toMatchObject({
    lidRotation: 15,
    deckRotation: 100,
  });
  expect(getLaptopView({ ...next, ...DEFAULT_HINGE })).toEqual(
    getLaptopView(laptop),
  );
});
