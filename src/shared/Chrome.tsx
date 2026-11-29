// Episode chrome: the running year bar and the end-card credits.
import React from "react";
import { AbsoluteFill, Easing, interpolate } from "remotion";
import { MONO } from "../fonts";
import { C } from "../theme";
import { type Credit, isAI } from "./Inserts";

const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;

/** Thin 2012 ——●—— 2021 bar under the headline. */
export const YearBar: React.FC<{ years: [number, number]; year: number; t: number; prevYear: number; beatStart: number }> = ({ years, year, prevYear, t, beatStart }) => {
  const [a, b] = years;
  const k = interpolate(t, [beatStart - 0.2, beatStart + 0.6], [prevYear, year], { ...clamp, easing: Easing.bezier(0.4, 0, 0.2, 1) });
  const x = (k - a) / (b - a);
  const W = 912;
  return (
    <div style={{ position: "absolute", left: 84, top: 392, width: W, height: 40 }}>
      <div style={{ position: "absolute", left: 0, right: 0, top: 18, height: 2, background: "#CFC8BB" }} />
      <div style={{ position: "absolute", left: 0, width: x * W, top: 17, height: 4, background: C.accent }} />
      {Array.from({ length: b - a + 1 }, (_, i) => i)
        .filter((i) => b - a <= 30 || (a + i) % 10 === 0)
        .map((i) => (
          <div key={i} style={{ position: "absolute", left: (i / (b - a)) * W - 1, top: 13, width: 2, height: 12, background: a + i <= k ? C.accent : "#BDB5A7" }} />
        ))}
      <div style={{ position: "absolute", left: x * W - 9, top: 10, width: 18, height: 18, borderRadius: 9, background: C.accent, boxShadow: `0 0 0 5px ${C.paper}` }} />
      <div style={{ position: "absolute", left: 0, top: 30, fontFamily: MONO, fontSize: 16, color: C.inkSoft }}>{a}</div>
      <div style={{ position: "absolute", right: 0, top: 30, fontFamily: MONO, fontSize: 16, color: C.inkSoft }}>{b}</div>
    </div>
  );
};

/** End card with photo credits (CC BY / BY-SA need attribution). */
export const CreditsCard: React.FC<{ credits: Credit[]; t: number; start: number }> = ({ credits, t, start }) => {
  if (!credits.length || t < start) return null;
  const o = interpolate(t, [start, start + 0.5], [0, 1], clamp);
  return (
    <AbsoluteFill style={{ background: `${C.paper}F2`, opacity: o, padding: "0 90px", justifyContent: "center" }}>
      <div style={{ fontFamily: MONO, fontSize: 24, letterSpacing: 6, color: C.accent, marginBottom: 26 }}>MEDIA CREDITS</div>
      {credits.some(isAI) ? (
        <div style={{ fontFamily: MONO, fontSize: 24, lineHeight: 1.4, color: C.ink, marginBottom: 8 }}>
          AI visualisations — generated images/clips, illustrative only
        </div>
      ) : null}
      {credits.filter((c) => !isAI(c)).map((c) => (
        <div key={c.name} style={{ fontFamily: MONO, fontSize: 24, lineHeight: 1.4, color: C.ink, marginBottom: 8 }}>
          {c.title.slice(0, 44)} — {c.creator ?? "unknown"} · {c.license}
        </div>
      ))}
      <div style={{ fontFamily: MONO, fontSize: 22, color: C.inkSoft, marginTop: 24 }}>Full links in the description. 3D models: original reconstructions.</div>
    </AbsoluteFill>
  );
};
