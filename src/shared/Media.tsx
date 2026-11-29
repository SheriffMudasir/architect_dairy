// Full-frame media under the overlays: full-bleed / wide photos and video clips.
import React from "react";
import { AbsoluteFill, Easing, Img, interpolate, Sequence, staticFile, useVideoConfig } from "remotion";
import { Video } from "@remotion/media";
import { C } from "../theme";
import { type Active, clamp, env, OUT } from "./Inserts";

/** Full-bleed photos sit UNDER the paper gradient so they blend into the page. */
export const FullBleed: React.FC<{ actives: Active[]; t: number; ep: string; dark?: boolean }> = ({ actives, t, ep, dark = false }) => {
  const wash = dark ? "#0E0D0C" : C.paper;
  const { fps } = useVideoConfig();
  return (
  <>
    {actives.map((a, i) => {
      if (a.ins.kind === "video") {
        const ins = a.ins;
        const [fx, fy] = ins.focus ?? [0.5, 0.5];
        return (
          <AbsoluteFill key={i} style={{ opacity: dark ? 1 : env(a, t), overflow: "hidden" }}>
            <Sequence from={Math.round(a.start * fps)} layout="none">
              <Video
                src={staticFile(`${ep}/media/${ins.src}.mp4`)}
                trimBefore={Math.round((ins.trimStart ?? 0) * fps)}
                muted
                style={{
                  width: "100%",
                  height: "100%",
                  objectFit: "cover",
                  objectPosition: `${fx * 100}% ${fy * 100}%`,
                  filter: ins.grade === "mono" ? "grayscale(1) contrast(1.05)" : "sepia(0.18) saturate(0.88) contrast(1.04)",
                }}
              />
            </Sequence>
            {dark ? null : <AbsoluteFill style={{ background: C.paper, opacity: 0.12, mixBlendMode: "multiply" }} />}
          </AbsoluteFill>
        );
      }
      if (a.ins.kind === "photo" && a.ins.layout === "wide") {
        // small archive photo: full-width print over a blurred, darkened copy of itself
        const ins = a.ins;
        const life = interpolate(a.local, [0, a.end - a.start + OUT], [0, 1], clamp);
        const z = ins.move === "out" ? 1.12 - 0.1 * life : 1.02 + 0.1 * life;
        const src = staticFile(`${ep}/media/${ins.src}.jpg`);
        const filter = ins.grade === "mono" ? "grayscale(1) contrast(1.1)" : "sepia(0.12) contrast(1.05)";
        return (
          <AbsoluteFill key={i} style={{ opacity: dark ? 1 : env(a, t), overflow: "hidden", background: wash }}>
            <Img src={src} style={{ position: "absolute", inset: -80, width: "calc(100% + 160px)", height: "calc(100% + 160px)", objectFit: "cover", filter: `${filter} blur(38px) brightness(0.45)` }} />
            <AbsoluteFill style={{ justifyContent: "center", alignItems: "center" }}>
              <Img src={src} style={{ width: "100%", scale: String(z), filter, boxShadow: "0 30px 80px rgba(0,0,0,0.6)" }} />
            </AbsoluteFill>
          </AbsoluteFill>
        );
      }
      if (a.ins.kind !== "photo" || a.ins.layout !== "full") return null;
      const ins = a.ins;
      const o = env(a, t);
      const life = interpolate(a.local, [0, a.end - a.start + OUT], [0, 1], clamp);
      const move = ins.move ?? "in";
      const zoom = move === "out" ? 1.2 - 0.12 * life : move === "in" ? 1.06 + 0.14 * life : 1.16;
      const pan = 70; // px of travel for directional moves
      const tx = move === "left" ? pan / 2 - pan * life : move === "right" ? -pan / 2 + pan * life : 0;
      const ty = move === "up" ? pan / 2 - pan * life : move === "down" ? -pan / 2 + pan * life : 0;
      const [fx, fy] = ins.focus ?? [0.5, 0.45];
      return (
        <AbsoluteFill key={i} style={{ opacity: dark ? 1 : o, overflow: "hidden", background: wash }}>
          <Img
            src={staticFile(`${ep}/media/${ins.src}.jpg`)}
            style={{
              width: "100%",
              height: "100%",
              objectFit: "cover",
              objectPosition: `${fx * 100}% ${fy * 100}%`,
              scale: String(zoom),
              translate: `${tx}px ${ty}px`,
              transformOrigin: `${fx * 100}% ${fy * 100}%`,
              filter: ins.grade === "mono" ? "grayscale(1) contrast(1.05) brightness(1.02)" : "sepia(0.18) saturate(0.88) contrast(1.04)",
            }}
          />
          {/* paper wash keeps the palette (paper look only) */}
          {dark ? null : <AbsoluteFill style={{ background: C.paper, opacity: 0.12, mixBlendMode: "multiply" }} />}
          {ins.sweep ? (
            <AbsoluteFill
              style={{
                background: `linear-gradient(115deg, transparent 30%, rgba(255,250,235,0.35) 48%, rgba(255,255,255,0.55) 50%, rgba(255,250,235,0.35) 52%, transparent 70%)`,
                translate: `${interpolate(a.local, [0.3, 2.4], [-120, 120], clamp)}% 0`,
                mixBlendMode: "screen",
              }}
            />
          ) : null}
          {/* reveal wipe (paper look only — the cinematic look hard-cuts) */}
          {dark ? null : <AbsoluteFill
            style={{
              background: C.paper,
              clipPath: `inset(0 0 ${a.start < 0.3 ? 100 : interpolate(a.local, [0, 0.55], [0, 100], { ...clamp, easing: Easing.bezier(0.7, 0, 0.2, 1) })}% 0)`,
            }}
          />}
        </AbsoluteFill>
      );
    })}
  </>
  );
};

