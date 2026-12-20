import { expect, test } from "bun:test";
import {
  DEFAULT_HINGE,
  getLaptopView,
  setLaptopTilt,
} from "../lib/laptopGeometry";

const laptop = {
  ...DEFAULT_HINGE,
  laptopTiltTarget: "keyboard",
  perspective: 800,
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
