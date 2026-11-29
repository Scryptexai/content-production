import React from "react";
import { AbsoluteFill, Audio, Easing, interpolate, staticFile, useCurrentFrame } from "remotion";
import { Batch04Motif, Batch04Scene, Batch04Short, getBatch04Short } from "../batch04.generated";
import { Monogram } from "../components/Marks";
import { BRAND_BEZIER, C, MARGIN } from "../theme";

const ease = Easing.bezier(...BRAND_BEZIER);
const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;

const fit = (text: string, base: number) => {
  const count = text.replace(/\n/g, "").length;
  if (count > 40) return Math.round(base * 0.64);
  if (count > 32) return Math.round(base * 0.74);
  if (count > 24) return Math.round(base * 0.86);
  return base;
};

/** Code-drawn, non-archival graphics. These motifs are intentionally abstract so
 * they cannot be mistaken for a historical photograph, document, or object. */
const Motif: React.FC<{ type: Batch04Motif; progress: number }> = ({ type, progress }) => {
  const common: React.CSSProperties = {
    position: "absolute",
    right: -152,
    top: 280,
    width: 790,
    height: 790,
    opacity: 0.25,
    transform: `rotate(${(progress - 0.5) * 12}deg)`,
  };

  if (type === "lens") {
    return (
      <svg viewBox="0 0 800 800" style={common} aria-label="Diagram optik orisinal">
        <circle cx="400" cy="400" r="280" fill="none" stroke={C.sage} strokeWidth="2" />
        <circle cx="400" cy="400" r="205" fill="none" stroke={C.orange} strokeWidth="12" strokeDasharray="14 20" />
        <circle cx="400" cy="400" r="102" fill="none" stroke={C.sage} strokeWidth="4" />
        <path d="M80 400H720M400 80V720" stroke={C.sage} strokeWidth="2" opacity="0.75" />
        <path d="M184 184L616 616M616 184L184 616" stroke={C.sage} strokeWidth="2" opacity="0.45" />
      </svg>
    );
  }

  if (type === "signal") {
    return (
      <svg viewBox="0 0 800 800" style={{ ...common, transform: `translateY(${progress * -18}px)` }} aria-label="Diagram sinyal orisinal">
        <circle cx="400" cy="400" r="310" fill="none" stroke={C.sage} strokeWidth="2" />
        <path d="M98 400H702" stroke={C.sage} strokeWidth="2" opacity="0.55" />
        {[88, 160, 238, 326, 430, 332, 242, 160, 88].map((height, index) => (
          <rect key={index} x={100 + index * 74} y={400 - height / 2} width={18} height={height} rx={9} fill={index === 4 ? C.orange : C.sage} />
        ))}
        <circle cx="400" cy="400" r="44" fill="none" stroke={C.orange} strokeWidth="10" />
      </svg>
    );
  }

  if (type === "specimen") {
    return (
      <svg viewBox="0 0 800 800" style={common} aria-label="Diagram material orisinal">
        <path d="M137 280C172 157 334 89 469 148C612 210 653 360 590 494C528 625 341 678 203 608C87 548 83 405 137 280Z" fill="none" stroke={C.sage} strokeWidth="4" />
        <path d="M243 274C302 216 390 202 476 245L549 298M234 460C337 509 450 502 550 435" fill="none" stroke={C.orange} strokeWidth="13" strokeLinecap="round" strokeDasharray="14 19" />
        <path d="M111 650L680 121M148 690L718 160" stroke={C.sage} strokeWidth="2" opacity="0.55" />
        <circle cx="400" cy="400" r="260" fill="none" stroke={C.sage} strokeWidth="2" strokeDasharray="7 22" />
      </svg>
    );
  }

  if (type === "document") {
    return (
      <svg viewBox="0 0 800 800" style={common} aria-label="Diagram verifikasi orisinal">
        <path d="M196 571L398 160L604 571Z" fill="none" stroke={C.sage} strokeWidth="4" />
        {[{ x: 398, y: 160 }, { x: 196, y: 571 }, { x: 604, y: 571 }].map(({ x, y }, index) => (
          <g key={`${x}-${y}`}>
            <circle cx={x} cy={y} r="54" fill={C.ink} stroke={index === 0 ? C.orange : C.sage} strokeWidth="10" />
            <circle cx={x} cy={y} r="20" fill={index === 0 ? C.orange : C.sage} />
          </g>
        ))}
        <path d="M270 412H526M310 490H486" stroke={C.sage} strokeWidth="9" strokeLinecap="round" opacity="0.75" />
        <circle cx="398" cy="414" r="113" fill="none" stroke={C.orange} strokeWidth="2" strokeDasharray="12 20" />
        <path d="M378 414L394 430L430 388" fill="none" stroke={C.orange} strokeWidth="12" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    );
  }

  return (
    <svg viewBox="0 0 800 800" style={common} aria-label="Diagram argumen orisinal">
      <path d="M126 148H510V304H236V461H650V618H126Z" fill="none" stroke={C.sage} strokeWidth="4" />
      <path d="M188 220H434M188 263H390M299 532H568M299 577H516" stroke={C.sage} strokeWidth="11" strokeLinecap="round" />
      <path d="M550 150V331M459 241H640" stroke={C.orange} strokeWidth="13" strokeLinecap="round" />
      <circle cx="550" cy="241" r="103" fill="none" stroke={C.orange} strokeWidth="2" strokeDasharray="8 18" />
    </svg>
  );
};

const KineticLine: React.FC<{ text: string; age: number; delay: number; large?: boolean; color?: string }> = ({ text, age, delay, large = false, color = C.ivory }) => {
  const words = text.split(" ");
  return (
    <div
      style={{
        fontFamily: "Space Grotesk",
        fontWeight: 700,
        fontSize: fit(text, large ? 96 : 42),
        lineHeight: 0.98,
        letterSpacing: "-0.045em",
        color,
      }}
    >
      {words.map((word, index) => {
        const p = interpolate(age, [delay + index * 2, delay + index * 2 + 13], [0, 1], { ...clamp, easing: ease });
        return (
          <span key={`${word}-${index}`} style={{ display: "inline-block", opacity: p, transform: `translateY(${(1 - p) * 26}px)`, marginRight: 17 }}>
            {word}
          </span>
        );
      })}
    </div>
  );
};

const TRACE_LABELS: Record<Batch04Motif, string[]> = {
  lens: ["FRAME", "ULANG", "BANDINGKAN", "PERIKSA", "SIMPULKAN"],
  signal: ["PERTANYAAN", "PENGAMAT", "ISYARAT", "RESPONS"],
  specimen: ["SAMPEL", "UJI", "BANDINGKAN", "TEMUAN"],
  document: ["BAHAN", "FORENSIK", "ARSIP", "TEKS"],
  argument: ["KLAIM", "BACA", "UJI", "TANGGAPAN"],
};

const TRACE_POINTS: Record<Batch04Motif, Array<[number, number]>> = {
  lens: [[86, 126], [235, 92], [386, 145], [535, 78], [688, 126]],
  signal: [[86, 132], [286, 132], [496, 70], [688, 132]],
  specimen: [[92, 82], [280, 164], [486, 89], [688, 142]],
  document: [[108, 161], [397, 64], [686, 161], [397, 208]],
  argument: [[92, 75], [282, 148], [495, 74], [689, 149]],
};

/** A motion-only evidence trace. It is deliberately an abstract process diagram,
 * not a simulated photograph, paper, fossil, animal, or historical object. */
const EvidenceTrace: React.FC<{ motif: Batch04Motif; age: number; sceneIndex: number }> = ({ motif, age, sceneIndex }) => {
  const points = TRACE_POINTS[motif];
  const labels = TRACE_LABELS[motif];
  const reveal = interpolate(age, [22, 52], [0, 1], { ...clamp, easing: ease });
  const sweep = interpolate(age, [10, 92], [-80, 860], clamp);
  const active = Math.min(points.length - 1, Math.max(0, Math.floor((age - 30) / 18)));
  const pulse = 0.82 + Math.sin((age + sceneIndex * 9) / 6) * 0.12;
  const pathData = points.map(([x, y], index) => `${index ? "L" : "M"}${x} ${y}`).join(" ");

  return (
    <div style={{ position: "absolute", left: MARGIN, right: MARGIN, top: 1124, height: 322, opacity: reveal, transform: `translateY(${(1 - reveal) * 26}px)` }}>
      <div style={{ position: "absolute", inset: 0, overflow: "hidden", borderTop: `1px solid ${C.sage}55`, borderBottom: `1px solid ${C.sage}33` }}>
        <div style={{ position: "absolute", inset: 0, opacity: 0.22, background: `linear-gradient(90deg, transparent 0%, transparent ${Math.max(0, sweep - 120)}px, ${C.orange} 0px, transparent ${sweep + 100}px, transparent 100%)` }} />
        <svg viewBox="0 0 800 250" style={{ position: "absolute", left: "50%", top: 26, width: 800, height: 250, transform: "translateX(-50%)" }} aria-label="Jejak pemeriksaan orisinal">
          <path d={pathData} fill="none" stroke={C.sage} strokeWidth="3" opacity="0.44" />
          <path d={pathData} fill="none" stroke={C.orange} strokeWidth="5" strokeDasharray="18 32" strokeDashoffset={-age * 2} opacity="0.9" />
          {points.map(([x, y], index) => {
            const isActive = index <= active;
            const scale = index === active ? pulse : 1;
            return (
              <g key={`${x}-${y}`} transform={`translate(${x} ${y}) scale(${scale})`}>
                <circle r="27" fill={C.ink} stroke={isActive ? C.orange : C.sage} strokeWidth={isActive ? 7 : 3} />
                <circle r={isActive ? 8 : 4} fill={isActive ? C.orange : C.sage} />
              </g>
            );
          })}
        </svg>
        <div style={{ position: "absolute", top: 25, left: 0, right: 0, display: "flex", justifyContent: "space-between", fontFamily: "Inter", fontWeight: 600, fontSize: 16, letterSpacing: "0.17em", color: C.sage }}>
          <span>JEJAK PEMERIKSAAN · {String(sceneIndex + 1).padStart(2, "0")}</span>
          <span>VISUALISASI ORISINAL</span>
        </div>
        <div style={{ position: "absolute", bottom: 23, left: 0, right: 0, display: "flex", justifyContent: "space-between", gap: 12 }}>
          {labels.slice(0, points.length).map((label, index) => (
            <span key={label} style={{ flex: 1, textAlign: index === 0 ? "left" : index === points.length - 1 ? "right" : "center", fontFamily: "Inter", fontWeight: 600, fontSize: 15, letterSpacing: "0.12em", color: index <= active ? C.ivory : C.sage, opacity: index <= active ? 0.84 : 0.6 }}>{label}</span>
          ))}
        </div>
      </div>
    </div>
  );
};

const Scene: React.FC<{ item: Batch04Short; scene: Batch04Scene; frame: number; sceneIndex: number; sceneFrames: number }> = ({ item, scene, frame, sceneIndex, sceneFrames }) => {
  const sceneStart = sceneIndex * sceneFrames;
  const age = frame - sceneStart;
  const inScene = interpolate(age, [0, 16], [0, 1], { ...clamp, easing: ease });
  const supportIn = interpolate(age, [12, 27], [0, 1], { ...clamp, easing: ease });
  const sourceIn = interpolate(age, [18, 32], [0, 1], { ...clamp, easing: ease });
  const progress = frame / Math.max(item.audioFrames, 1);

  return (
    <AbsoluteFill style={{ overflow: "hidden" }}>
      <AbsoluteFill style={{ background: `radial-gradient(78% 48% at 94% 19%, ${C.orange}27 0%, ${C.ink} 61%)` }} />
      <div
        style={{
          position: "absolute",
          inset: -100,
          opacity: 0.11,
          backgroundImage: `linear-gradient(${C.sage} 1px, transparent 1px), linear-gradient(90deg, ${C.sage} 1px, transparent 1px)`,
          backgroundSize: "58px 58px",
          transform: `translate(${progress * -70}px, ${progress * -70}px)`,
        }}
      />
      <Motif type={scene.motif} progress={progress} />

      <div style={{ position: "absolute", left: MARGIN, right: MARGIN, top: 106 }}>
        <div style={{ display: "flex", justifyContent: "space-between", fontFamily: "Inter", fontSize: 21, fontWeight: 600, letterSpacing: "0.22em", color: C.sage }}>
          <span>{item.slotId} · INTERNAL MASTER</span>
          <span>{String(sceneIndex + 1).padStart(2, "0")} / {String(item.scenes.length).padStart(2, "0")}</span>
        </div>
        <div style={{ height: 2, backgroundColor: C.sage, marginTop: 21, opacity: 0.34 }} />
        <div style={{ height: 3, width: `${((sceneIndex + 1) / item.scenes.length) * 100}%`, backgroundColor: C.orange, marginTop: -2 }} />
      </div>

      <div style={{ position: "absolute", left: MARGIN, right: MARGIN, top: 354, opacity: inScene }}>
        <div style={{ fontFamily: "Inter", fontWeight: 600, fontSize: 26, letterSpacing: "0.26em", color: C.orange, marginBottom: 46 }}>{scene.eyebrow}</div>
        <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
          {scene.headline.split("\n").map((line, index) => <KineticLine key={line} text={line} age={age} delay={4 + index * 5} large />)}
        </div>
        <div style={{ width: 116, height: 5, backgroundColor: C.orange, marginTop: 56 }} />
        <div style={{ marginTop: 35, maxWidth: 720, color: C.ivory, opacity: supportIn * 0.84, transform: `translateY(${(1 - supportIn) * 18}px)`, fontFamily: "Inter", fontWeight: 600, fontSize: 34, lineHeight: 1.27, letterSpacing: "0.012em" }}>
          {scene.support}
        </div>
      </div>

      <EvidenceTrace motif={scene.motif} age={age} sceneIndex={sceneIndex} />
      <div style={{ position: "absolute", right: MARGIN - 16, bottom: 388, fontFamily: "Space Grotesk", fontWeight: 700, fontSize: scene.stamp.length <= 2 ? 274 : 152, lineHeight: 0.84, letterSpacing: "-0.09em", color: C.ivory, opacity: 0.075, transform: `translateY(${(1 - inScene) * 30}px)` }}>{scene.stamp}</div>

      <div style={{ position: "absolute", left: MARGIN, right: MARGIN, bottom: 98, opacity: sourceIn }}>
        <div style={{ height: 1, backgroundColor: C.sage, opacity: 0.34, marginBottom: 18 }} />
        <div style={{ display: "flex", justifyContent: "space-between", gap: 28, fontFamily: "Inter", fontWeight: 600, fontSize: 17, lineHeight: 1.35, letterSpacing: "0.1em", color: C.sage }}>
          <span>DIAGRAM ORISINAL · SUMBER DI DESKRIPSI</span>
          <span style={{ textAlign: "right", maxWidth: 440 }}>{item.sourceLine}</span>
        </div>
      </div>
    </AbsoluteFill>
  );
};

const SourceOutro: React.FC<{ item: Batch04Short; frame: number }> = ({ item, frame }) => {
  const p = interpolate(frame - item.audioFrames, [0, 15], [0, 1], { ...clamp, easing: ease });
  return (
    <AbsoluteFill style={{ backgroundColor: C.ink, alignItems: "center", justifyContent: "center", opacity: p }}>
      <div style={{ transform: `scale(${0.86 + p * 0.14})` }}><Monogram width={150} /></div>
      <div style={{ marginTop: 37, fontFamily: "Space Grotesk", fontWeight: 700, fontSize: 40, letterSpacing: "0.2em", color: C.ivory }}>ODDCHAPTER</div>
      <div style={{ marginTop: 28, maxWidth: 720, textAlign: "center", fontFamily: "Inter", fontWeight: 600, fontSize: 21, lineHeight: 1.4, letterSpacing: "0.16em", color: C.sage }}>DIAGRAM ORISINAL · {item.sourceLine}</div>
    </AbsoluteFill>
  );
};

/**
 * Batch 04 original-only master candidate. This composition is limited to the
 * five scripts covered by BATCH_04_OWNER_PRODUCTION_EXCEPTION.md. It must not
 * be repurposed for any held slot or presented as a licensed archival cut.
 */
export const Batch04Short: React.FC<{ shortId?: string }> = ({ shortId = "B04-S02-ORIGINAL-ONLY" }) => {
  const frame = useCurrentFrame();
  const item = getBatch04Short(shortId);
  const sceneFrames = Math.ceil(item.audioFrames / item.scenes.length);
  const sceneIndex = Math.min(item.scenes.length - 1, Math.floor(frame / sceneFrames));

  if (frame >= item.audioFrames) return <SourceOutro item={item} frame={frame} />;

  return (
    <AbsoluteFill style={{ backgroundColor: C.ink }}>
      <Audio src={staticFile(item.audio)} />
      <Scene item={item} scene={item.scenes[sceneIndex]} frame={frame} sceneIndex={sceneIndex} sceneFrames={sceneFrames} />
    </AbsoluteFill>
  );
};
