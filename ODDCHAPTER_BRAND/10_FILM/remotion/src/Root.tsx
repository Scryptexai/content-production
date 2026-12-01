import React from "react";
import { AbsoluteFill, Composition, Easing, interpolate, useCurrentFrame } from "remotion";
import { TransitionSeries, springTiming } from "@remotion/transitions";
import { slide } from "@remotion/transitions/slide";
import "./fonts";
import { Film } from "./Film";
import { Captions } from "./scenes/Captions";
import { Episode } from "./scenes/Episode";
import { LongForm, LongFormDoc } from "./scenes/LongForm";
import { KINDS, PlateGallery } from "./scenes/PlateGallery";
import timingJson from "./timing.generated.json";
import longformJson from "./longform.generated.json";
import longformLf04Json from "./longform.lf04.generated.json";
import { BRAND_BEZIER, C, FPS, H, T, W } from "./theme";
import { Monogram, Wordmark } from "./components/Marks";
import { ShortOutro, OUTRO_FRAMES } from "./scenes/ShortOutro";
import { MapZoom, MapZoomProps } from "./scenes/MapZoom";
import { SmongReview } from "./scenes/SmongReview";
import { AK_EP12_PREPROD_FRAMES, SinarBangunPreprod } from "./scenes/SinarBangunPreprod";
import { BATCH04_SHORTS } from "./batch04.generated";
import { BATCH04_FOOTAGE_SHORTS } from "./batch04.footage.generated";
import { Batch04Short } from "./scenes/Batch04Short";
import { Batch04FootageShort } from "./scenes/Batch04FootageShort";
import { Batch04SceneSpecificProof } from "./scenes/Batch04SceneSpecificProof";
import { BATCH04_SCENE_SPECIFIC_SHORTS } from "./batch04.scene-specific.generated";
import { Batch04SceneSpecificShort } from "./scenes/Batch04SceneSpecificShort";

const ease = Easing.bezier(...BRAND_BEZIER);

/** One static frame — proves the browser can rasterise type and the marks. */
const FilmCaptioned: React.FC = () => (
  <>
    <Film />
    <Captions />
  </>
);

const TestFrame: React.FC = () => (
  <AbsoluteFill style={{ backgroundColor: C.ink, alignItems: "center", justifyContent: "center" }}>
    <Monogram width={360} />
    <div style={{ marginTop: 64 }}>
      <Wordmark capHeight={92} />
    </div>
    <div
      style={{
        marginTop: 48,
        fontFamily: "Inter",
        fontWeight: 500,
        fontSize: 26,
        letterSpacing: "0.24em",
        color: C.sage,
      }}
    >
      STATIC FRAME TEST
    </div>
  </AbsoluteFill>
);

/** One animated scene + one transition — the pre-flight video. */
const TestMotion: React.FC = () => {
  const frame = useCurrentFrame();
  const p = interpolate(frame, [0, 30], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: ease,
  });
  return (
    <AbsoluteFill style={{ backgroundColor: C.ink, alignItems: "center", justifyContent: "center" }}>
      <div style={{ opacity: p, transform: `scale(${0.9 + 0.1 * p})` }}>
        <Monogram width={420} />
      </div>
      <div
        style={{
          marginTop: 60,
          fontFamily: "Space Grotesk",
          fontWeight: 700,
          fontSize: 64,
          color: C.ivory,
          opacity: p,
          letterSpacing: "0.02em",
        }}
      >
        RENDER TEST
      </div>
      <div
        style={{
          marginTop: 26,
          fontFamily: "Inter",
          fontWeight: 500,
          fontSize: 24,
          letterSpacing: "0.22em",
          color: C.sage,
          opacity: p,
        }}
      >
        CHROMIUM · REMOTION · 1080×1920
      </div>
    </AbsoluteFill>
  );
};

const Card: React.FC<{ bg: string; label: string }> = ({ bg, label }) => (
  <AbsoluteFill style={{ backgroundColor: bg, alignItems: "center", justifyContent: "center" }}>
    <div style={{ fontFamily: "Space Grotesk", fontWeight: 700, fontSize: 90, color: C.ink }}>{label}</div>
  </AbsoluteFill>
);

/**
 * TransitionSeries is installed and tested here, then deliberately *not* used in
 * the film: the brand cuts hard between scenes and forbids dissolves.
 */
const TestTransition: React.FC = () => (
  <TransitionSeries>
    <TransitionSeries.Sequence durationInFrames={22}>
      <Card bg={C.ivory} label="A" />
    </TransitionSeries.Sequence>
    <TransitionSeries.Transition presentation={slide()} timing={springTiming({ config: { damping: 200 }, durationInFrames: 14 })} />
    <TransitionSeries.Sequence durationInFrames={22}>
      <Card bg={C.sage} label="B" />
    </TransitionSeries.Sequence>
  </TransitionSeries>
);

export const RemotionRoot: React.FC = () => (
  <>
    <Composition
      id="ODDCHAPTER-PILOT-001"
      component={Film}
      durationInFrames={T.total}
      fps={FPS}
      width={W}
      height={H}
    />
    <Composition
      id="ODDCHAPTER-PILOT-001-CAPTIONS"
      component={FilmCaptioned}
      durationInFrames={T.total}
      fps={FPS}
      width={W}
      height={H}
    />
    {(Object.keys(timingJson) as string[]).map((epId) => (
      <Composition
        key={epId}
        id={`ODDCHAPTER-${epId}`}
        component={Episode}
        defaultProps={{ epId }}
        durationInFrames={(timingJson as any)[epId].totalFrames}
        fps={FPS}
        width={W}
        height={H}
      />
    ))}
    <Composition
      id="ODDCHAPTER-LONGFORM-EP01"
      component={LongForm}
      defaultProps={{ data: longformJson as unknown as LongFormDoc }}
      durationInFrames={(longformJson as any).totalFrames}
      fps={FPS}
      width={(longformJson as any).width ?? 1920}
      height={(longformJson as any).height ?? 1080}
    />
    {/* LF04 carries its own sealed timing/visual document; it never borrows EP01 input. */}
    <Composition
      id="ODDCHAPTER-LONGFORM-LF04-TAMBORA"
      component={LongForm}
      defaultProps={{ data: longformLf04Json as unknown as LongFormDoc }}
      durationInFrames={(longformLf04Json as any).totalFrames}
      fps={(longformLf04Json as any).fps ?? FPS}
      width={(longformLf04Json as any).width ?? 1920}
      height={(longformLf04Json as any).height ?? 1080}
    />
    {/* Slow data diagrams are sampled in Remotion at 6 fps, then exact frames are
        duplicated (never interpolated) into the 30-fps delivery master. This
        keeps full-HD long-form rendering feasible on the two-core sandbox while
        preserving the 1920×1080 / 30-fps deliverable. */}
    <Composition
      id="ODDCHAPTER-LONGFORM-LF04-TAMBORA-6FPS"
      component={LongForm}
      defaultProps={{ data: longformLf04Json as unknown as LongFormDoc }}
      durationInFrames={Math.round((longformLf04Json as any).duration * 6)}
      fps={6}
      width={(longformLf04Json as any).width ?? 1920}
      height={(longformLf04Json as any).height ?? 1080}
    />
    <Composition
      id="ODDCHAPTER-AK-EP11-REMOTION-REVIEW"
      component={SmongReview}
      durationInFrames={1065}
      fps={FPS}
      width={W}
      height={H}
    />
    {/* Planning composition only: no Remotion render or master is authorized yet. */}
    <Composition
      id="ODDCHAPTER-AK-EP12-SINAR-BANGUN-PREPROD"
      component={SinarBangunPreprod}
      durationInFrames={AK_EP12_PREPROD_FRAMES}
      fps={FPS}
      width={W}
      height={H}
    />
    {/* Owner-authorized, original-only internal masters. They deliberately use
        no external plates and remain blocked from upload until the release gate. */}
    {BATCH04_SHORTS.map((entry) => (
      <Composition
        key={entry.id}
        id={entry.id}
        component={Batch04Short}
        defaultProps={{ shortId: entry.id }}
        durationInFrames={entry.durationInFrames}
        fps={FPS}
        width={W}
        height={H}
      />
    ))}
    {/* Footage-led internal-review successors: Coverr stock is labelled as
        illustration and does not represent archival evidence. */}
    {BATCH04_FOOTAGE_SHORTS.map((entry) => (
      <Composition
        key={entry.id}
        id={entry.id}
        component={Batch04FootageShort}
        defaultProps={{ shortId: entry.id }}
        durationInFrames={entry.durationInFrames}
        fps={FPS}
        width={W}
        height={H}
      />
    ))}
    {/* Approved Batch 04 production treatment: exact narrated visual, not stock b-roll. */}
    {BATCH04_SCENE_SPECIFIC_SHORTS.map((entry) => (
      <Composition
        key={entry.id}
        id={entry.id}
        component={Batch04SceneSpecificShort}
        defaultProps={{ shortId: entry.id }}
        durationInFrames={entry.durationInFrames}
        fps={FPS}
        width={W}
        height={H}
      />
    ))}
    {/* Direction proof: three narration-specific illustrative camera shots, not stock b-roll. */}
    <Composition
      id="B04-S02-SCENE-SPECIFIC-PROOF"
      component={Batch04SceneSpecificProof}
      durationInFrames={360}
      fps={FPS}
      width={W}
      height={H}
    />
    <Composition
      id="SHORT-OUTRO-9X16"
      component={ShortOutro}
      durationInFrames={OUTRO_FRAMES}
      fps={FPS}
      width={W}
      height={H}
    />
    {/* Shot peta asli zoom-in ke lokasi kejadian (00G §1b) — props datang
        dari job JSON lewat scripts/render-mapzoom.mjs; frameRange dipakai
        untuk memotong ke durasi narasi. */}
    <Composition
      id="MAP-ZOOM"
      component={MapZoom}
      durationInFrames={400}
      fps={FPS}
      width={W}
      height={H}
      defaultProps={
        {
          src: "maps/ireland_location_map.svg",
          natural: { w: 1450, h: 1807 },
          bounds: { n: 55.6, s: 51.2, w: -11.0, e: -5.0 },
          target: { lat: 54.545, lon: -5.717 },
          fromScale: 1,
          toScale: 6,
          zoomIn: 20,
          zoomOut: 110,
          zone: { lat: 54.545, lon: -5.717, r: 74 },
          zoneFrame: 128,
          points: [{ lat: 54.545, lon: -5.717, label: "DRUMHERG · DEKAT COMBER" }],
          pointsFrame: 126,
          headline: "1928 · DRUMHERG",
          sub: "Irlandia Utara",
          credit: "Peta: NordNordWest · Wikimedia Commons · CC BY-SA",
          durationInFrames: 217,
        } as MapZoomProps
      }
    />
    <Composition id="PLATE-GALLERY" component={PlateGallery} durationInFrames={KINDS.length} fps={FPS} width={W} height={H} />
    <Composition id="TEST-FRAME" component={TestFrame} durationInFrames={1} fps={FPS} width={W} height={H} />
    <Composition id="TEST-MOTION" component={TestMotion} durationInFrames={FPS * 3} fps={FPS} width={W} height={H} />
    <Composition id="TEST-TRANSITION" component={TestTransition} durationInFrames={30} fps={FPS} width={W} height={H} />
  </>
);
