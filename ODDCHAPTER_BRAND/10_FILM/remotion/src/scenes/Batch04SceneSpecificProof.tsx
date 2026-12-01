import React from "react";
import { AbsoluteFill, Audio, Img, Sequence, interpolate, staticFile, useCurrentFrame } from "remotion";
import { C, MARGIN } from "../theme";

const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;

type Shot = {
  asset: string;
  eyebrow: string;
  headline: string;
  note: string;
  angle: string;
  from: number;
  duration: number;
  scaleA: number;
  scaleB: number;
  xA: number;
  xB: number;
  yA: number;
  yB: number;
};

/*
 * Direction proof, not an archival reconstruction. Every shot maps to an
 * explicit narrated fact and names its camera angle in the production UI.
 * The 3D illustrations are deliberately labelled so no viewer can confuse them
 * with historical photographs, documents, or factual evidence.
 */
const shots: Shot[] = [
  {
    asset: "assets/batch04-scene-specific/cottingley_01_five-frames.png",
    eyebrow: "HOOK · LIMA FOTO",
    headline: "LIMA FOTO.\nSATU CERITA BESAR.",
    note: "Lima gambar terlihat seperti bukti—sebelum proses pembuatannya diuji.",
    angle: "TOP-DOWN · BUKAN FOTO ARSIP",
    from: 0, duration: 115, scaleA: 1.05, scaleB: 1.2, xA: 0, xB: 0, yA: -12, yB: 28,
  },
  {
    asset: "assets/batch04-scene-specific/cottingley_02_camera-plates.png",
    eyebrow: "1920 · UJI BUKTI BARU",
    headline: "KAMERA.\nPELAT BERTANDA.",
    note: "Gardner memberi kamera dan pelat bertanda untuk foto berikutnya.",
    angle: "LOW THREE-QUARTER · PROPS ILUSTRATIF",
    from: 115, duration: 120, scaleA: 1.2, scaleB: 1.06, xA: -24, xB: 20, yA: 8, yB: -15,
  },
  {
    asset: "assets/batch04-scene-specific/cottingley_03_cutout-pin.png",
    eyebrow: "PENJELASAN ELSIE",
    headline: "CUTOUT.\nPENITI.",
    note: "Bentuk paper cutout dipasang pada latar—bukan bukti peri asli.",
    angle: "MACRO TOP-DOWN · PROSES ILUSTRATIF",
    from: 235, duration: 125, scaleA: 1.08, scaleB: 1.23, xA: 0, xB: -25, yA: 0, yB: 34,
  },
];

const Shot: React.FC<{ shot: Shot; index: number }> = ({ shot, index }) => {
  const frame = useCurrentFrame();
  const p = interpolate(frame, [0, shot.duration - 1], [0, 1], clamp);
  const inP = interpolate(frame, [0, 11], [0, 1], clamp);
  const outP = interpolate(frame, [shot.duration - 8, shot.duration], [1, 0], clamp);
  const opacity = Math.min(inP, outP);
  const scale = interpolate(p, [0, 1], [shot.scaleA, shot.scaleB]);
  const x = interpolate(p, [0, 1], [shot.xA, shot.xB]);
  const y = interpolate(p, [0, 1], [shot.yA, shot.yB]);
  const words = shot.headline.split(" ");

  return (
    <AbsoluteFill style={{ backgroundColor: "#080A0D", overflow: "hidden", opacity }}>
      <Img src={staticFile(shot.asset)} style={{ width: "100%", height: "100%", objectFit: "cover", transform: `scale(${scale}) translate(${x}px, ${y}px)`, filter: "saturate(0.78) contrast(1.08) brightness(0.82)" }} />
      <AbsoluteFill style={{ background: "linear-gradient(180deg, rgba(4,7,10,0.66) 0%, rgba(4,7,10,0.05) 28%, rgba(4,7,10,0.06) 48%, rgba(4,7,10,0.91) 100%)" }} />
      <div style={{ position: "absolute", left: MARGIN, right: MARGIN, top: 84, display: "flex", justifyContent: "space-between", color: C.ivory, fontFamily: "Inter", fontWeight: 700, fontSize: 18, letterSpacing: "0.16em" }}>
        <span>B04-S02 · SCENE PROOF</span>
        <span>{String(index + 1).padStart(2, "0")} / 03</span>
      </div>
      <div style={{ position: "absolute", left: MARGIN, right: MARGIN, top: 122, height: 3, backgroundColor: "rgba(244,240,232,0.26)" }}>
        <div style={{ width: `${((index + p) / shots.length) * 100}%`, height: "100%", backgroundColor: C.orange }} />
      </div>
      <div style={{ position: "absolute", left: MARGIN, top: 166, color: C.orange, fontFamily: "Inter", fontWeight: 700, fontSize: 17, letterSpacing: "0.17em" }}>ILUSTRASI AI · BUKAN ARSIP</div>
      <div style={{ position: "absolute", left: MARGIN, right: MARGIN, top: 965 }}>
        <div style={{ color: C.orange, fontFamily: "Inter", fontWeight: 700, fontSize: 19, letterSpacing: "0.18em", marginBottom: 24 }}>{shot.eyebrow}</div>
        <div style={{ color: C.ivory, fontFamily: "Space Grotesk", fontWeight: 700, fontSize: 82, letterSpacing: "-0.055em", lineHeight: 0.94, maxWidth: 820 }}>
          {words.map((word, wordIndex) => {
            const wordP = interpolate(frame, [8 + wordIndex * 3, 19 + wordIndex * 3], [0, 1], clamp);
            return <span key={`${word}-${wordIndex}`} style={{ display: "inline-block", marginRight: 14, opacity: wordP, transform: `translateY(${(1 - wordP) * 27}px)` }}>{word}</span>;
          })}
        </div>
        <div style={{ width: 112, height: 5, backgroundColor: C.orange, marginTop: 30 }} />
      </div>
      <div style={{ position: "absolute", left: MARGIN, right: MARGIN, bottom: 166, display: "flex", justifyContent: "center" }}>
        <div style={{ maxWidth: 870, backgroundColor: "rgba(6,8,11,0.84)", borderTop: `2px solid ${C.orange}`, padding: "18px 28px 20px", color: C.ivory, fontFamily: "Inter", fontWeight: 600, fontSize: 31, textAlign: "center", lineHeight: 1.23 }}>{shot.note}</div>
      </div>
      <div style={{ position: "absolute", left: MARGIN, right: MARGIN, bottom: 90, display: "flex", justifyContent: "space-between", color: C.sage, fontFamily: "Inter", fontWeight: 700, fontSize: 14, letterSpacing: "0.12em" }}>
        <span>{shot.angle}</span><span>VISUAL DIPETAKAN KE NARASI</span>
      </div>
    </AbsoluteFill>
  );
};

/** Twelve-second review proof: targeted illustrative shots—not topical b-roll. */
export const Batch04SceneSpecificProof: React.FC = () => (
  <AbsoluteFill style={{ backgroundColor: C.ink }}>
    <Audio src={staticFile("audio/batch04/B04-S02_cottingley-fairies_final.mp3")} />
    {shots.map((shot, index) => <Sequence key={shot.asset} from={shot.from} durationInFrames={shot.duration}><Shot shot={shot} index={index} /></Sequence>)}
  </AbsoluteFill>
);
