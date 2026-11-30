import React from "react";
import {
  AbsoluteFill,
  Audio,
  Easing,
  OffthreadVideo,
  interpolate,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import { Batch04FootageShort, getBatch04FootageShort } from "../batch04.footage.generated";
import { Monogram } from "../components/Marks";
import { C, MARGIN } from "../theme";
import { CutFlash } from "./PhotoScene";

const ease = Easing.bezier(0.16, 1, 0.3, 1);
const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;

const fit = (text: string, base: number) => {
  const count = text.replace(/\n/g, "").length;
  if (count > 31) return Math.round(base * 0.7);
  if (count > 23) return Math.round(base * 0.84);
  return base;
};

const kinetic = (frame: number, start: number, duration = 16) =>
  interpolate(frame, [start, start + duration], [0, 1], { ...clamp, easing: ease });

const KineticPoint: React.FC<{ text: string; age: number }> = ({ text, age }) => {
  const words = text.replace(/\n/g, " ").split(" ");
  return (
    <div
      style={{
        color: C.ivory,
        fontFamily: "Space Grotesk",
        fontWeight: 700,
        fontSize: fit(text, 82),
        letterSpacing: "-0.055em",
        lineHeight: 0.95,
        textWrap: "balance",
      }}
    >
      {words.map((word, index) => {
        const p = kinetic(age, 5 + index * 2.5, 12);
        return (
          <span
            key={`${word}-${index}`}
            style={{
              display: "inline-block",
              marginRight: 14,
              opacity: p,
              transform: `translateY(${(1 - p) * 31}px)`,
            }}
          >
            {word}
          </span>
        );
      })}
    </div>
  );
};

const Scan: React.FC<{ age: number; length: number }> = ({ age, length }) => {
  const p = Math.max(0, Math.min(1, age / Math.max(length, 1)));
  return (
    <div
      style={{
        position: "absolute",
        left: 0,
        right: 0,
        top: p * 1920,
        height: 2,
        opacity: 0.43,
        background: "linear-gradient(90deg, transparent, rgba(244,240,232,0.34) 25%, rgba(244,240,232,0.34) 75%, transparent)",
      }}
    />
  );
};

const Header: React.FC<{ item: Batch04FootageShort; currentCut: number; totalCuts: number; progress: number }> = ({ item, currentCut, totalCuts, progress }) => (
  <div style={{ position: "absolute", left: MARGIN, right: MARGIN, top: 82 }}>
    <div style={{ display: "flex", justifyContent: "space-between", gap: 24, color: C.ivory, fontFamily: "Inter", fontWeight: 700, fontSize: 18, letterSpacing: "0.15em" }}>
      <span>{item.slotId} · REVIEW CUT</span>
      <span>{String(currentCut).padStart(2, "0")} / {String(totalCuts).padStart(2, "0")}</span>
    </div>
    <div style={{ position: "relative", marginTop: 18, height: 4, backgroundColor: "rgba(244,240,232,0.25)" }}>
      <div style={{ width: `${progress * 100}%`, height: "100%", backgroundColor: C.orange }} />
    </div>
  </div>
);

const StockTag: React.FC<{ age: number }> = ({ age }) => {
  const p = kinetic(age, 10, 12);
  return (
    <div style={{ position: "absolute", left: MARGIN, top: 172, display: "flex", alignItems: "center", gap: 12, opacity: 0.9 * p, transform: `translateY(${(1 - p) * -14}px)` }}>
      <div style={{ width: 8, height: 8, borderRadius: "50%", backgroundColor: C.orange }} />
      <span style={{ color: C.ivory, fontFamily: "Inter", fontWeight: 700, fontSize: 17, letterSpacing: "0.16em", textShadow: "0 2px 10px rgba(0,0,0,0.8)" }}>
        ILUSTRASI · FOOTAGE STOK
      </span>
    </div>
  );
};

const Caption: React.FC<{ text: string; age: number }> = ({ text, age }) => {
  const p = kinetic(age, 18, 14);
  return (
    <div style={{ position: "absolute", left: MARGIN, right: MARGIN, bottom: 202, display: "flex", justifyContent: "center", pointerEvents: "none" }}>
      <div style={{ maxWidth: 880, backgroundColor: "rgba(9,11,14,0.83)", padding: "18px 24px 20px", borderTop: `2px solid ${C.orange}`, opacity: p, transform: `translateY(${(1 - p) * 18}px)`, boxShadow: "0 18px 44px rgba(0,0,0,0.45)" }}>
        <div style={{ color: C.ivory, fontFamily: "Inter", fontWeight: 600, fontSize: 32, lineHeight: 1.26, textAlign: "center", textWrap: "balance" }}>{text}</div>
      </div>
    </div>
  );
};

const FootageScene: React.FC<{ item: Batch04FootageShort; frame: number; sceneIndex: number; sceneFrames: number }> = ({ item, frame, sceneIndex, sceneFrames }) => {
  const { fps } = useVideoConfig();
  const scene = item.scenes[sceneIndex];
  const sceneStart = sceneIndex * sceneFrames;
  const sceneAge = frame - sceneStart;
  const halfFrames = Math.ceil(sceneFrames / 2);
  const cutInScene = Math.min(1, Math.floor(sceneAge / halfFrames));
  const cutStart = sceneStart + cutInScene * halfFrames;
  const age = frame - cutStart;
  const cutFrames = Math.min(halfFrames, item.audioFrames - cutStart);
  const source = scene.cuts[cutInScene];
  const progress = Math.min(1, frame / Math.max(item.audioFrames - 1, 1));
  const pointIn = kinetic(age, 4, 16);
  const captionDelay = cutInScene === 0 ? 16 : 10;
  const drift = Math.min(1, age / Math.max(cutFrames, 1));
  const phase = (sceneIndex * 2 + cutInScene) % 4;
  const scale = phase === 0 ? 1.16 - drift * 0.07 : phase === 1 ? 1.08 + drift * 0.1 : phase === 2 ? 1.2 - drift * 0.1 : 1.1 + drift * 0.075;
  const tx = phase === 1 ? -42 + drift * 84 : phase === 3 ? 38 - drift * 76 : 0;
  const ty = phase === 0 ? 22 - drift * 42 : phase === 2 ? -18 + drift * 36 : 0;
  const flicker = Math.max(0, 0.022 + 0.012 * Math.sin(age / 7 + sceneIndex));

  return (
    <AbsoluteFill style={{ overflow: "hidden", backgroundColor: "#06080A" }}>
      <OffthreadVideo
        src={staticFile(source.clip)}
        trimBefore={Math.round(source.offset * fps)}
        muted
        style={{ width: "100%", height: "100%", objectFit: "cover", transform: `scale(${scale}) translate(${tx}px, ${ty}px)`, filter: "saturate(0.72) contrast(1.10) brightness(0.88)" }}
      />
      <AbsoluteFill style={{ background: "linear-gradient(180deg, rgba(4,6,9,0.74) 0%, rgba(4,6,9,0.08) 28%, rgba(4,6,9,0.14) 48%, rgba(4,6,9,0.9) 100%)" }} />
      <AbsoluteFill style={{ backgroundColor: C.ivory, opacity: flicker, mixBlendMode: "overlay" }} />
      <Scan age={age} length={cutFrames} />
      <Header item={item} currentCut={sceneIndex * 2 + cutInScene + 1} totalCuts={item.scenes.length * 2} progress={progress} />
      <StockTag age={age} />

      <div style={{ position: "absolute", left: MARGIN, right: MARGIN, top: 946, opacity: pointIn, transform: `translateY(${(1 - pointIn) * 40}px)` }}>
        <div style={{ display: "inline-block", color: C.orange, fontFamily: "Inter", fontWeight: 700, fontSize: 19, letterSpacing: "0.21em", marginBottom: 24 }}>{scene.eyebrow}</div>
        <KineticPoint text={scene.headline} age={age} />
        <div style={{ width: 104, height: 5, marginTop: 30, backgroundColor: C.orange }} />
      </div>

      <Caption text={scene.caption} age={age - captionDelay} />
      <div style={{ position: "absolute", left: MARGIN, right: MARGIN, bottom: 102, display: "flex", justifyContent: "space-between", gap: 24, color: "rgba(214,222,208,0.86)", fontFamily: "Inter", fontWeight: 600, fontSize: 15, letterSpacing: "0.12em" }}>
        <span>COVERR · FREE LICENSE</span>
        <span style={{ textAlign: "right" }}>BUKAN ARSIP PERISTIWA</span>
      </div>
      <CutFlash age={age} strong={cutInScene === 0} />
    </AbsoluteFill>
  );
};

const SourceOutro: React.FC<{ item: Batch04FootageShort }> = ({ item }) => {
  const frame = useCurrentFrame();
  const p = kinetic(frame - item.audioFrames, 0, 15);
  return (
    <AbsoluteFill style={{ backgroundColor: C.ink, alignItems: "center", justifyContent: "center", opacity: p }}>
      <div style={{ transform: `scale(${0.86 + p * 0.14})` }}><Monogram width={148} /></div>
      <div style={{ marginTop: 34, color: C.ivory, fontFamily: "Space Grotesk", fontWeight: 700, fontSize: 38, letterSpacing: "0.19em" }}>ODDCHAPTER</div>
      <div style={{ marginTop: 30, maxWidth: 780, padding: "0 80px", color: C.sage, fontFamily: "Inter", fontWeight: 600, fontSize: 19, lineHeight: 1.5, letterSpacing: "0.12em", textAlign: "center" }}>
        FOOTAGE STOK: COVERR · ILUSTRASI, BUKAN ARSIP<br />
        SUMBER FAKTA: {item.sourceLine}
      </div>
    </AbsoluteFill>
  );
};

/** Footage-led successor to the superseded original-only Batch 04 review pass. */
export const Batch04FootageShort: React.FC<{ shortId?: string }> = ({ shortId = "B04-S02-FOOTAGE-REVIEW" }) => {
  const frame = useCurrentFrame();
  const item = getBatch04FootageShort(shortId);
  const sceneFrames = Math.ceil(item.audioFrames / item.scenes.length);
  const sceneIndex = Math.min(item.scenes.length - 1, Math.floor(frame / sceneFrames));

  if (frame >= item.audioFrames) return <SourceOutro item={item} />;

  return (
    <AbsoluteFill style={{ backgroundColor: C.ink }}>
      <Audio src={staticFile(item.audio)} />
      <FootageScene item={item} frame={frame} sceneIndex={sceneIndex} sceneFrames={sceneFrames} />
    </AbsoluteFill>
  );
};
