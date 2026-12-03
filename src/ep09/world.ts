// Storyboard for episode 9 — the White House complex in 3D: the mansion with its porticoes, the
// colonnades and wings; the East Wing collapses, the new wing rises (bigger than the mansion), a steel
// frame grows through the court fight and tops out; Truman's 1949–52 gutting as a hollow ghost.
// Dimensions are approximate (metres; x = east, y = south, z = up).
import { box, ease, ellipse, Item, lerp, rng, V3 } from "../iso/engine";
import { beatClock, makeCamAt, Shot } from "../shared/camera";
import { Timeline } from "../shared/timeline";
import { Tag, World } from "../shared/types";
import { C } from "../theme";

const LAWN = "#2E3A2C";
const PLATE = "#24221F";
const WHITE = "#EEEBE4";
const STONE = "#D9CDB6";
const STEEL = "#E06A3A";
const GHOST = "#E2472B";

const SHOTS: Record<string, Shot> = {
  hook: { yaw: 0.5, scale: 6.0, target: [10, 0, 6], drift: 0.02 },
  gone: { yaw: 0.45, scale: 7.5, target: [55, 0, 4], drift: 0.03 },
  side: { yaw: 0.35, scale: 5.4, target: [30, 0, 8], drift: 0.03 },
  lost: { yaw: 0.5, scale: 7.5, target: [62, 0, 4], drift: 0.03 },
  size: { yaw: 0.3, scale: 5.0, target: [35, 0, 8], drift: 0.03 },
  price: { yaw: 0.6, scale: 5.6, target: [40, 0, 8], drift: 0.04 },
  donors: { yaw: 0.6, scale: 5.6, target: [40, 0, 8], drift: 0.04 },
  courts: { yaw: 0.4, scale: 6.2, target: [55, 0, 8], drift: 0.03 },
  scotus: { yaw: 0.25, scale: 6.2, target: [55, 0, 8], drift: 0.03 },
  topping: { yaw: 0.55, scale: 7.2, target: [65, -5, 12], drift: 0.04 },
  pro: { yaw: 0.35, scale: 7.0, target: [0, 0, 8], drift: 0.03 },
  con: { yaw: 0.4, scale: 5.2, target: [35, 0, 8], drift: 0.03 },
  line: { yaw: 0.3, scale: 5.0, target: [25, 0, 8], drift: 0.04 },
  keep: { yaw: 0.3, scale: 5.0, target: [25, 0, 8], drift: 0.04 },
  next: { yaw: 0.3, scale: 5.0, target: [25, 0, 8], drift: 0.04 },
};

export const camAt = makeCamAt(SHOTS);

const st = (fill: string, opacity = 1) => ({ fill, stroke: C.ink, sw: 0.9, opacity });

/** Dashed outline of a box (ghost of something lost). */
const ghostBox = (x: number, y: number, w: number, d: number, h: number, o: number): Item[] => {
  if (o <= 0) return [];
  const P = (dx: number, dy: number, dz: number): V3 => [x + dx, y + dy, dz];
  const ring = (z: number) => [P(0, 0, z), P(w, 0, z), P(w, d, z), P(0, d, z), P(0, 0, z)];
  const items: Item[] = [ring(0), ring(h)].map((pts) => ({ kind: "line" as const, pts, stroke: GHOST, sw: 1.6, dash: "6 5", opacity: o, bias: 3 }));
  for (const [dx, dy] of [[0, 0], [w, 0], [w, d], [0, d]]) items.push({ kind: "line", pts: [P(dx, dy, 0), P(dx, dy, h)], stroke: GHOST, sw: 1.6, dash: "6 5", opacity: o, bias: 3 });
  return items;
};

/** The Executive Residence: main block, south bow + portico, north portico. `hollow` = Truman gutting. */
const mansion = (o: number, hollow: number): Item[] => {
  const items: Item[] = [];
  if (hollow < 1) items.push(...box(-26, -13, 0, 52, 26, 18, st(WHITE, o * (1 - hollow))));
  items.push(...ghostBox(-26, -13, 52, 26, 18, hollow * o));
  // roof balustrade line
  items.push({ kind: "line", pts: [[-26, -13, 19], [26, -13, 19], [26, 13, 19], [-26, 13, 19], [-26, -13, 19]], stroke: C.ink, sw: 0.7, opacity: o * (1 - hollow) });
  // window rows on the south face
  if (hollow < 0.5)
    for (const z of [3, 8.5, 14])
      for (let x = -22; x <= 22; x += 4.4)
        items.push({ kind: "poly", flat: true, pts: [[x - 0.9, 13.02, z], [x + 0.9, 13.02, z], [x + 0.9, 13.02, z + 2.6], [x - 0.9, 13.02, z + 2.6]], fill: "#5A6670", opacity: o, bias: 2 });
  // south portico: a semicircular bow of columns
  const bow = ellipse(8, 7, 0, 18, 0, 13).filter((p) => p[1] >= 13);
  for (const p of bow) items.push({ kind: "line", pts: [[p[0], p[1] + 1, 3], [p[0], p[1] + 1, 16]], stroke: WHITE, sw: 2.2, opacity: o * (1 - hollow), bias: 2 });
  items.push({ kind: "poly", flat: true, pts: bow.map(([x, y]) => [x, y + 1.2, 16.2] as V3), fill: WHITE, stroke: C.ink, sw: 0.6, opacity: o * (1 - hollow) });
  // north portico
  for (let x = -7; x <= 7; x += 3.5) items.push({ kind: "line", pts: [[x, -20, 0], [x, -20, 15]], stroke: WHITE, sw: 2.2, opacity: o * (1 - hollow), bias: 2 });
  items.push(...box(-8.5, -21, 15, 17, 8, 2.5, st(WHITE, o * (1 - hollow))));
  return items;
};

/** The new wing: a classical block with a colonnade on its south face. `rise` 0..1. */
const newWing = (rise: number, o: number): Item[] => {
  if (rise <= 0 || o <= 0) return [];
  const h = 20 * rise;
  const items: Item[] = [...box(30, -36, 0, 76, 66, h, st(STONE, o))];
  if (rise > 0.95) {
    for (let x = 34; x <= 102; x += 4.5) items.push({ kind: "line", pts: [[x, 30.4, 1], [x, 30.4, 18]], stroke: "#F4EEE2", sw: 2, opacity: o, bias: 2 });
    items.push(...box(54, 30, 18, 28, 2, 4, st(STONE, o)));
  }
  return items;
};

/** Structural steel for the new wing, growing to `rise` (0..1). */
const steel = (rise: number, o: number, t: number, finalBeam: number): Item[] => {
  if (rise <= 0 || o <= 0) return [];
  const items: Item[] = [];
  const top = 20 * rise;
  items.push({ kind: "poly", ground: true, flat: true, pts: [[30, -36, 0.02], [106, -36, 0.02], [106, 30, 0.02], [30, 30, 0.02]], fill: "#3A332C", opacity: o });
  for (let x = 30; x <= 106; x += 9.5)
    for (let y = -36; y <= 30; y += 11) items.push({ kind: "line", pts: [[x, y, 0], [x, y, top]], stroke: STEEL, sw: 1.4, opacity: o, bias: 2 });
  for (let z = 5; z <= top + 0.01; z += 5) {
    for (let y = -36; y <= 30; y += 11) items.push({ kind: "line", pts: [[30, y, z], [106, y, z]], stroke: STEEL, sw: 1.1, opacity: o * 0.9, bias: 2 });
    for (let x = 30; x <= 106; x += 9.5) items.push({ kind: "line", pts: [[x, -36, z], [x, 30, z]], stroke: STEEL, sw: 1.1, opacity: o * 0.9, bias: 2 });
  }
  // a crane, and the final beam being lowered into place
  items.push({ kind: "line", pts: [[112, -10, 0], [112, -10, 38], [70, -10, 38]], stroke: "#E2AE34", sw: 2.4, opacity: o, bias: 3 });
  if (finalBeam > 0) {
    const z = lerp(36, 20, ease(finalBeam));
    items.push({ kind: "line", pts: [[74, -10, 38], [74, -10, z + 0.3]], stroke: "#E2AE34", sw: 0.8, opacity: o, bias: 3 });
    items.push({ kind: "line", pts: [[64, -10, z], [84, -10, z]], stroke: "#FFFFFF", sw: 3.2, opacity: o, bias: 4 });
  }
  void t;
  return items;
};

export const worldAt = (tl: Timeline, t: number): World => {
  const { fr, since } = beatClock(tl, t);
  const items: Item[] = [];
  const tags: Tag[] = [];
  const between = (a: string, b: string) => since(a) && !since(b);

  // grounds: the lawn and the plate
  items.push({ kind: "poly", ground: true, flat: true, pts: [[-110, -60, 0], [130, -60, 0], [130, 70, 0], [-110, 70, 0]], fill: PLATE, opacity: 1 });
  items.push({ kind: "poly", ground: true, flat: true, pts: ellipse(70, 34, 0.01, 40, 0, 46), fill: LAWN, opacity: 1 });

  // ---- the west side never changes: colonnade + West Wing
  items.push(...box(-60, -3, 0, 34, 6, 5, st(WHITE)));
  items.push(...box(-95, -15, 0, 35, 30, 9, st(WHITE)));

  // ---- the mansion (hollow ghost during Truman)
  const hollow = between("pro", "con") ? ease(fr("pro", 0.35, 0.6)) : 0;
  items.push(...mansion(1, hollow));
  if (hollow > 0.5) tags.push({ key: "tr", text: "TRUMAN 1949–52: GUTTED, REBUILT", at: [0, 0, 24], opacity: fr("pro", 0.55, 0.7), tone: "accent" });

  // ---- the East Wing + colonnade: intact, then collapsing
  let east = 1;
  if (since("gone")) east = 1 - ease(fr("gone", 0.15, 0.7));
  if (east > 0) {
    items.push(...box(26, -3, 0, 29, 6, 5 * east, st(WHITE)));
    items.push(...box(55, -15, 0, 25, 30, 9 * east, st(WHITE)));
  }
  if (since("gone") && !since("side")) {
    // dust
    const r = rng(3);
    const d = fr("gone", 0.2, 1);
    for (let i = 0; i < 40; i++)
      items.push({ kind: "dot", p: [55 + r() * 25, -15 + r() * 30, (r() * 8 + 2) * d], r: 0.6 + r(), fill: "#8A8378", opacity: (1 - d) * 0.8, bias: 5 });
  }
  // the ghost of what was lost
  const ghost = between("gone", "side") ? fr("gone", 0.6, 0.8) : between("lost", "size") ? 1 : 0;
  items.push(...ghostBox(55, -15, 25, 30, 9, ghost), ...ghostBox(26, -3, 29, 6, 5, ghost));
  if (between("gone", "side")) tags.push({ key: "ew", text: "EAST WING · 1902–2025", at: [67, 0, 11], opacity: fr("gone", 0.7, 0.85), tone: "accent" });
  if (between("lost", "size")) {
    tags.push({ key: "l1", text: "1902", at: [67, -15, 5], opacity: fr("lost", 0.1, 0.25), tone: "paper", align: "right" });
    tags.push({ key: "l2", text: "PUBLIC ENTRANCE", at: [67, 0, 10], opacity: fr("lost", 0.6, 0.75), tone: "paper" });
    tags.push({ key: "l3", text: "FIRST LADY'S OFFICE", at: [80, 10, 6], opacity: fr("lost", 0.55, 0.7), tone: "accent", align: "left" });
  }

  // ---- the new wing: massing (rises in "side"), steel through the court fight, massing again
  const steelPhase = between("courts", "pro");
  if (since("side") && !steelPhase) {
    const rise = between("side", "lost") ? ease(fr("side", 0.05, 0.5)) : 1;
    const o = between("lost", "size") ? 0.15 : between("pro", "con") ? 0.2 : 1;
    items.push(...newWing(rise, o));
    if (between("side", "lost")) {
      tags.push({ key: "nw", text: "NEW WING · ~90,000 SQ FT", at: [68, -3, 23], opacity: fr("side", 0.4, 0.55), tone: "accent" });
      tags.push({ key: "mn", text: "THE MANSION · ~55,000", at: [0, 0, 24], opacity: fr("side", 0.45, 0.6), tone: "paper" });
    }
    if (between("con", "line")) {
      tags.push({ key: "c1", text: "DEMOLISHED · OCT 2025", at: [68, -3, 24], opacity: fr("con", 0.2, 0.35), tone: "accent" });
      tags.push({ key: "c2", text: "APPROVED · FEB–MAR 2026", at: [68, -3, 30], opacity: fr("con", 0.35, 0.5), tone: "paper" });
    }
  }
  if (steelPhase) {
    let rise = 0.45;
    if (since("courts")) rise = lerp(0.45, 0.6, fr("courts", 0, 1));
    if (since("scotus")) rise = lerp(0.6, 0.92, fr("scotus", 0, 1));
    if (since("topping")) rise = lerp(0.92, 1, fr("topping", 0, 0.4));
    const beam = since("topping") ? fr("topping", 0.2, 0.75) : 0;
    items.push(...steel(rise, 1, t, beam));
    if (since("topping")) tags.push({ key: "to", text: "TOPPED OUT · 4 NOV 2026", at: [74, -10, 26], opacity: fr("topping", 0.7, 0.85), tone: "accent" });
  }

  return { items, tags };
};
