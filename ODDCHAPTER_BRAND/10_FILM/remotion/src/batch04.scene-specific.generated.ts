import { BATCH04_SHORTS, Batch04Scene } from "./batch04.generated";

export type SceneSpecificShot = Batch04Scene & {
  /** Original AI illustration, labelled in-frame. Never an archival claim. */
  asset: string;
  /** Full narration line deliberately represented by the visible object/action. */
  caption: string;
  /** Explicit intended camera framing; this is production data, not decorative copy. */
  angle: string;
};

export type SceneSpecificShort = {
  id: string;
  slotId: string;
  sourceLine: string;
  audio: string;
  audioFrames: number;
  durationInFrames: number;
  outputBase: string;
  scenes: SceneSpecificShot[];
};

const original = new Map(BATCH04_SHORTS.map((item) => [item.slotId, item]));
const sceneSpecific = (slotId: string, shots: Omit<SceneSpecificShot, keyof Batch04Scene>[]) => {
  const source = original.get(slotId);
  if (!source || shots.length !== source.scenes.length) throw new Error(`${slotId}: scene-specific source is incomplete`);
  return {
    ...source,
    id: `${slotId}-SCENE-SPECIFIC`,
    outputBase: source.outputBase.replace("original-only_internal-master", "scene-specific_internal-master"),
    scenes: source.scenes.map((scene, i) => ({ ...scene, ...shots[i] })),
  } as SceneSpecificShort;
};

/**
 * Only compositions with fully approved scene maps enter this array. The other
 * three eligible scripts deliberately wait for their own six exact visual shots;
 * no stock b-roll fallback exists in this standard.
 */
export const BATCH04_SCENE_SPECIFIC_SHORTS: SceneSpecificShort[] = [
  sceneSpecific("B04-S02", [
    { asset: "assets/batch04-scene-specific/cottingley_01_five-frames.png", angle: "TOP-DOWN · LIMA FRAME", caption: "Lima foto peri membuat orang dewasa percaya kamera telah menangkap dunia lain." },
    { asset: "assets/batch04-scene-specific/cottingley_04_two-frames-stream.png", angle: "HIGH OBLIQUE · DUA FRAME", caption: "Tahun 1917, Frances Griffiths dan Elsie Wright membuat dua foto di Cottingley." },
    { asset: "assets/batch04-scene-specific/cottingley_02_camera-plates.png", angle: "LOW THREE-QUARTER · KAMERA + PELAT", caption: "Pada 1920, Gardner memberi kamera dan pelat bertanda untuk meminta bukti baru." },
    { asset: "assets/batch04-scene-specific/cottingley_03_cutout-pin.png", angle: "MACRO TOP-DOWN · CUTOUT + PENITI", caption: "Surat Elsie menjelaskan gambar buatan yang dipasang dengan peniti." },
    { asset: "assets/batch04-scene-specific/cottingley_05_fifth-frame-question.png", angle: "TOP-DOWN · FRAME KELIMA TERPISAH", caption: "Frances tetap menganggap foto kelima asli sampai ia meninggal." },
    { asset: "assets/batch04-scene-specific/cottingley_06_lens-story.png", angle: "EXTREME MACRO · LENSA + KARTU", caption: "Kamera tidak otomatis lebih jujur daripada orang yang memegangnya." },
  ]),
  sceneSpecific("B04-S06", [
    { asset: "assets/batch04-scene-specific/hans_01_hoof-count.png", angle: "EXTREME LOW MACRO · KUKU + HITUNGAN", caption: "Tahun 1904, seekor kuda bernama Hans menjawab hitungan dengan ketukan kaki." },
    { asset: "assets/batch04-scene-specific/hans_02_test-layout.png", angle: "TOP-DOWN · LAYOUT KOMISI", caption: "Komisi pertama tidak menemukan isyarat yang disengaja—bukan trik sirkus sederhana." },
    { asset: "assets/batch04-scene-specific/hans_03_sightline.png", angle: "SIDE CUTAWAY · GARIS PANDANG", caption: "Hans konsisten saat penanya tahu jawabannya dan masih bisa dilihat olehnya." },
    { asset: "assets/batch04-scene-specific/hans_04_posture-cue.png", angle: "MACRO THREE-QUARTER · POSTUR", caption: "Pfungst menelusuri perubahan postur yang sangat kecil saat jawaban mendekat." },
    { asset: "assets/batch04-scene-specific/hans_05_hidden-answer.png", angle: "TOP-DOWN · JAWABAN TERSEMBUNYI", caption: "Pemiliknya tidak harus berbohong untuk mengirim sinyal tanpa sadar." },
    { asset: "assets/batch04-scene-specific/hans_06_method-question.png", angle: "TOP-DOWN · METODE UJI", caption: "Dalam eksperimen, subjek dapat melihat petunjuk yang peneliti sendiri tidak sadar ia kirim." },
  ]),
];

export const getSceneSpecificShort = (id: string): SceneSpecificShort => {
  const item = BATCH04_SCENE_SPECIFIC_SHORTS.find((entry) => entry.id === id);
  if (!item) throw new Error(`Unknown scene-specific composition: ${id}`);
  return item;
};
