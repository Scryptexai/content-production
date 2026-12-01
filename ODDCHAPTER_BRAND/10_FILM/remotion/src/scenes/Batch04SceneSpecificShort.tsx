import React from "react";
import { AbsoluteFill, Audio, Img, Sequence, interpolate, staticFile, useCurrentFrame } from "remotion";
import { SceneSpecificShort, SceneSpecificShot, getSceneSpecificShort } from "../batch04.scene-specific.generated";
import { Monogram } from "../components/Marks";
import { C, MARGIN } from "../theme";

const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const progress = (frame: number, duration: number) => Math.max(0, Math.min(1, frame / Math.max(1, duration - 1)));
const fit = (text: string) => text.replace(/\n/g, "").length > 27 ? 70 : 82;

const Scene: React.FC<{ item: SceneSpecificShort; shot: SceneSpecificShot; index: number; sceneFrames: number }> = ({ item, shot, index, sceneFrames }) => {
  const frame = useCurrentFrame();
  const p = progress(frame, sceneFrames);
  const inP = interpolate(frame, [0, 12], [0, 1], clamp);
  const outP = interpolate(frame, [sceneFrames - 8, sceneFrames], [1, 0], clamp);
  const opacity = Math.min(inP, outP);
  // One source illustration gets two intentional camera beats: a context push,
  // then a macro evidence crop. It remains one exact narrated object, never b-roll.
  const secondBeat = frame >= sceneFrames * 0.52;
  const localP = secondBeat ? (p - 0.52) / 0.48 : p / 0.52;
  const phase = index % 4;
  const scaleA = secondBeat ? 1.24 : 1.07;
  const scaleB = secondBeat ? 1.38 : 1.17;
  const xBase = phase === 1 ? -26 : phase === 3 ? 22 : 0;
  const yBase = phase === 0 ? -18 : phase === 2 ? 18 : 0;
  const scale = interpolate(localP, [0, 1], [scaleA, scaleB]);
  const x = interpolate(localP, [0, 1], [xBase, -xBase * 0.75]);
  const y = interpolate(localP, [0, 1], [yBase, -yBase * 0.72]);
  const headlineWords = shot.headline.split(/\s+/);
  const cutP = interpolate(frame, [sceneFrames * 0.52 - 3, sceneFrames * 0.52 + 3], [0, 1], clamp);
  const totalCuts = item.scenes.length * 2;
  const cutNumber = index * 2 + (secondBeat ? 2 : 1);

  return (
    <AbsoluteFill style={{ opacity, overflow: "hidden", backgroundColor: C.ink }}>
      <Img src={staticFile(shot.asset)} style={{ width: "100%", height: "100%", objectFit: "cover", transform: `scale(${scale}) translate(${x}px, ${y}px)`, filter: "saturate(0.78) contrast(1.08) brightness(0.82)" }} />
      <AbsoluteFill style={{ background: "linear-gradient(180deg, rgba(4,6,9,0.70) 0%, rgba(4,6,9,0.04) 29%, rgba(4,6,9,0.08) 52%, rgba(4,6,9,0.94) 100%)" }} />
      <AbsoluteFill style={{ backgroundColor: C.orange, opacity: cutP > 0 && cutP < 0.5 ? (0.5 - cutP) * 0.15 : 0, mixBlendMode: "screen" }} />
      <div style={{ position: "absolute", left: MARGIN, right: MARGIN, top: 82, display: "flex", justifyContent: "space-between", color: C.ivory, fontFamily: "Inter", fontWeight: 700, fontSize: 18, letterSpacing: "0.16em" }}>
        <span>{item.slotId} · SCENE-SPECIFIC</span><span>{String(cutNumber).padStart(2, "0")} / {String(totalCuts).padStart(2, "0")}</span>
      </div>
      <div style={{ position: "absolute", left: MARGIN, right: MARGIN, top: 122, height: 3, backgroundColor: "rgba(244,240,232,0.25)" }}><div style={{ width: `${((index + p) / item.scenes.length) * 100}%`, height: "100%", backgroundColor: C.orange }} /></div>
      <div style={{ position: "absolute", left: MARGIN, top: 166, color: C.orange, fontFamily: "Inter", fontWeight: 700, fontSize: 17, letterSpacing: "0.17em" }}>ILUSTRASI AI · BUKAN ARSIP</div>
      <div style={{ position: "absolute", left: MARGIN, right: MARGIN, top: 940 }}>
        <div style={{ color: C.orange, fontFamily: "Inter", fontWeight: 700, fontSize: 19, letterSpacing: "0.18em", marginBottom: 25 }}>{shot.eyebrow}</div>
        <div style={{ color: C.ivory, fontFamily: "Space Grotesk", fontWeight: 700, fontSize: fit(shot.headline), lineHeight: 0.94, letterSpacing: "-0.055em", maxWidth: 840 }}>
          {headlineWords.map((word, wordIndex) => {
            const wordP = interpolate(frame, [7 + wordIndex * 3, 19 + wordIndex * 3], [0, 1], clamp);
            return <span key={`${word}-${wordIndex}`} style={{ display: "inline-block", marginRight: 14, opacity: wordP, transform: `translateY(${(1 - wordP) * 27}px)` }}>{word}</span>;
          })}
        </div>
        <div style={{ width: 108, height: 5, backgroundColor: C.orange, marginTop: 29 }} />
      </div>
      <div style={{ position: "absolute", left: MARGIN, right: MARGIN, bottom: 166, display: "flex", justifyContent: "center" }}>
        <div style={{ maxWidth: 890, backgroundColor: "rgba(6,8,11,0.86)", borderTop: `2px solid ${C.orange}`, color: C.ivory, padding: "18px 28px 20px", fontFamily: "Inter", fontWeight: 600, fontSize: 31, lineHeight: 1.23, textAlign: "center" }}>{shot.caption}</div>
      </div>
      <div style={{ position: "absolute", left: MARGIN, right: MARGIN, bottom: 90, display: "flex", justifyContent: "space-between", gap: 24, color: C.sage, fontFamily: "Inter", fontWeight: 700, fontSize: 14, letterSpacing: "0.12em" }}><span>{shot.angle}</span><span>VISUAL DIPETAKAN KE NARASI</span></div>
    </AbsoluteFill>
  );
};

const Outro: React.FC<{ item: SceneSpecificShort }> = ({ item }) => {
  const frame = useCurrentFrame();
  const p = interpolate(frame - item.audioFrames, [0, 15], [0, 1], clamp);
  return <AbsoluteFill style={{ backgroundColor: C.ink, alignItems: "center", justifyContent: "center", opacity: p }}><Monogram width={148} /><div style={{ marginTop: 32, color: C.ivory, fontFamily: "Space Grotesk", fontWeight: 700, fontSize: 38, letterSpacing: "0.19em" }}>ODDCHAPTER</div><div style={{ marginTop: 27, maxWidth: 760, padding: "0 80px", color: C.sage, fontFamily: "Inter", fontWeight: 600, fontSize: 19, lineHeight: 1.5, letterSpacing: "0.12em", textAlign: "center" }}>VISUALISASI AI · BUKAN ARSIP<br />SUMBER FAKTA: {item.sourceLine}</div></AbsoluteFill>;
};

/** Canonical Batch 04 production treatment: exact narrated visual, exact angle. */
export const Batch04SceneSpecificShort: React.FC<{ shortId?: string }> = ({ shortId = "B04-S02-SCENE-SPECIFIC" }) => {
  const frame = useCurrentFrame();
  const item = getSceneSpecificShort(shortId);
  const sceneFrames = Math.ceil(item.audioFrames / item.scenes.length);
  const sceneIndex = Math.min(item.scenes.length - 1, Math.floor(frame / sceneFrames));
  if (frame >= item.audioFrames) return <Outro item={item} />;
  return <AbsoluteFill style={{ backgroundColor: C.ink }}><Audio src={staticFile(item.audio)} />{item.scenes.map((shot, index) => <Sequence key={shot.asset} from={index * sceneFrames} durationInFrames={sceneFrames}><Scene item={item} shot={shot} index={index} sceneFrames={sceneFrames} /></Sequence>)}</AbsoluteFill>;
};
