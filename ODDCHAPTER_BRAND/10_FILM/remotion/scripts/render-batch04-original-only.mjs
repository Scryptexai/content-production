/*
 * Render the five owner-authorised Batch 04 original-only internal masters.
 *
 * This command intentionally has no upload, scheduling, Drive, queue, or
 * metadata operation. It only renders the five compositions listed below,
 * normalises their narration, captures visual-QC stills, and writes provenance.
 *
 * Usage:
 *   node scripts/render-batch04-original-only.mjs
 *   node scripts/render-batch04-original-only.mjs B04-S16-ORIGINAL-ONLY
 */
import crypto from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import url from "node:url";
import { execFileSync, spawnSync } from "node:child_process";
import { bundle } from "@remotion/bundler";
import { renderMedia, renderStill, selectComposition } from "@remotion/renderer";
import ffmpegInstaller from "@ffmpeg-installer/ffmpeg";
import ffprobeInstaller from "@ffprobe-installer/ffprobe";
import { chromiumArgs, resolveChromium } from "./chromium.mjs";

const here = path.dirname(url.fileURLToPath(import.meta.url));
const root = path.resolve(here, "..");
const repo = path.resolve(root, "..", "..", "..");
const publicDir = path.join(root, "public");
const outputRoot = path.join(root, "output", "batch04");
const masterDir = path.join(outputRoot, "masters");
const qcDir = path.join(outputRoot, "qc");
const reportDir = path.join(outputRoot, "reports");
const exceptionFile = path.join(repo, "ODDCHAPTER_BRAND", "11_CONTENT", "02_SCRIPT", "BATCH_04_OWNER_PRODUCTION_EXCEPTION.md");
const FFMPEG = ffmpegInstaller.path;
const FFPROBE = ffprobeInstaller.path;
const TARGET_LUFS = -14;

const jobs = [
  { id: "B04-S02-ORIGINAL-ONLY", audio: "B04-S02_cottingley-fairies_final.mp3", output: "B04-S02_cottingley-fairies_original-only_internal-master.mp4", frames: 1695 },
  { id: "B04-S06-ORIGINAL-ONLY", audio: "B04-S06_clever-hans_final.mp3", output: "B04-S06_clever-hans_original-only_internal-master.mp4", frames: 1527 },
  { id: "B04-S07-ORIGINAL-ONLY", audio: "B04-S07_piltdown-man_final.mp3", output: "B04-S07_piltdown-man_original-only_internal-master.mp4", frames: 1471 },
  { id: "B04-S15-ORIGINAL-ONLY", audio: "B04-S15_hitler-diaries_final.mp3", output: "B04-S15_hitler-diaries_original-only_internal-master.mp4", frames: 1707 },
  { id: "B04-S16-ORIGINAL-ONLY", audio: "B04-S16_sokal-affair_final.mp3", output: "B04-S16_sokal-affair_original-only_internal-master.mp4", frames: 1334 },
];

const requestedIds = process.argv.slice(2);
const selected = requestedIds.length ? jobs.filter((job) => requestedIds.includes(job.id)) : jobs;
const hasUnknownComposition = requestedIds.length > 0 && selected.length !== requestedIds.length;
if (!selected.length || hasUnknownComposition) {
  throw new Error(`Unknown Batch 04 composition: ${requestedIds.join(", ")}`);
}

const assert = (condition, message) => {
  if (!condition) throw new Error(message);
};
const sha256 = (file) => crypto.createHash("sha256").update(fs.readFileSync(file)).digest("hex");
const exec = (bin, args) => execFileSync(bin, args, { stdio: "inherit" });
const capture = (bin, args) => {
  const result = spawnSync(bin, args, { encoding: "utf8", maxBuffer: 16 * 1024 * 1024 });
  if (result.error) throw result.error;
  if (result.status !== 0) throw new Error(`${path.basename(bin)} failed:\n${result.stderr?.slice(-2000)}`);
  return `${result.stdout || ""}${result.stderr || ""}`;
};
const probe = (file) => JSON.parse(execFileSync(FFPROBE, [
  "-v", "error",
  "-show_entries", "format=filename,duration,size,bit_rate:stream=codec_name,codec_type,width,height,r_frame_rate,avg_frame_rate,pix_fmt,sample_rate,channels",
  "-of", "json", file,
], { encoding: "utf8" }));
const getStream = (info, type) => info.streams.find((stream) => stream.codec_type === type);
const loudness = (file) => {
  const text = capture(FFMPEG, ["-hide_banner", "-i", file, "-af", `loudnorm=I=${TARGET_LUFS}:TP=-1.5:LRA=9:print_format=json`, "-f", "null", "-"]);
  const match = text.match(/\{[^{}]*"input_i"[^{}]*\}/s);
  if (!match) throw new Error(`Cannot read loudnorm result for ${file}`);
  return JSON.parse(match[0]);
};
const measureFilter = (measurement) =>
  `loudnorm=I=${TARGET_LUFS}:TP=-1.5:LRA=9:measured_I=${measurement.input_i}:measured_TP=${measurement.input_tp}` +
  `:measured_LRA=${measurement.input_lra}:measured_thresh=${measurement.input_thresh}:offset=${measurement.target_offset}:linear=true`;

assert(fs.existsSync(exceptionFile), `Owner production exception is missing: ${exceptionFile}`);
for (const job of selected) {
  assert(fs.existsSync(path.join(publicDir, "audio", "batch04", job.audio)), `Missing final audio for ${job.id}`);
}
fs.mkdirSync(masterDir, { recursive: true });
fs.mkdirSync(qcDir, { recursive: true });
fs.mkdirSync(reportDir, { recursive: true });

const browser = await resolveChromium();
const browserOptions = {
  browserExecutable: browser.executablePath,
  chromiumOptions: { gl: "swangle" },
  args: chromiumArgs,
};
console.log(`browser: ${browser.engine} ${browser.version}`);
console.log("bundling Batch 04 original-only compositions …");
const serveUrl = await bundle({ entryPoint: path.join(root, "src", "index.ts"), publicDir });

const rendered = [];
for (const job of selected) {
  const composition = await selectComposition({ serveUrl, id: job.id, ...browserOptions });
  assert(
    composition.width === 1080 && composition.height === 1920 && composition.fps === 30 && composition.durationInFrames === job.frames,
    `${job.id} composition contract mismatch: ${composition.width}x${composition.height} @${composition.fps}, ${composition.durationInFrames}f`,
  );

  const safe = job.id.toLowerCase();
  const jobQc = path.join(qcDir, safe);
  fs.mkdirSync(jobQc, { recursive: true });
  const stillFrames = {
    opening: 10,
    middle: Math.floor((composition.durationInFrames - 30) / 2),
    source_outro: composition.durationInFrames - 10,
  };
  for (const [name, frame] of Object.entries(stillFrames)) {
    const file = path.join(jobQc, `${name}.png`);
    await renderStill({ composition, serveUrl, output: file, frame, ...browserOptions });
  }

  const raw = path.join(masterDir, `${path.parse(job.output).name}_raw.mp4`);
  const master = path.join(masterDir, job.output);
  console.log(`rendering: ${job.id} · ${composition.durationInFrames}f`);
  await renderMedia({
    composition,
    serveUrl,
    codec: "h264",
    outputLocation: raw,
    audioCodec: "aac",
    audioBitrate: "192k",
    videoBitrate: "8M",
    x264Preset: "medium",
    pixelFormat: "yuv420p",
    concurrency: 2,
    imageFormat: "png",
    ...browserOptions,
  });

  const rawInfo = probe(raw);
  const rawVideo = getStream(rawInfo, "video");
  const rawAudio = getStream(rawInfo, "audio");
  assert(rawVideo?.codec_name === "h264" && rawVideo.width === 1080 && rawVideo.height === 1920 && rawVideo.pix_fmt === "yuv420p", `${job.id}: raw visual contract failed`);
  assert(rawAudio, `${job.id}: Remotion did not produce narration audio`);

  const before = loudness(raw);
  exec(FFMPEG, [
    "-y", "-hide_banner", "-loglevel", "error", "-i", raw,
    "-map", "0:v:0", "-map", "0:a:0",
    "-c:v", "copy",
    "-af", `${measureFilter(before)},aresample=48000`,
    "-c:a", "aac", "-b:a", "192k", "-ar", "48000", "-ac", "2",
    "-movflags", "+faststart",
    master,
  ]);

  const info = probe(master);
  const video = getStream(info, "video");
  const audio = getStream(info, "audio");
  const after = loudness(master);
  assert(video?.codec_name === "h264" && video.width === 1080 && video.height === 1920 && video.pix_fmt === "yuv420p", `${job.id}: final visual contract failed`);
  assert(video.r_frame_rate === "30/1", `${job.id}: final fps is ${video.r_frame_rate}`);
  assert(audio?.codec_name === "aac" && audio.sample_rate === "48000" && audio.channels === 2, `${job.id}: final audio contract failed`);
  assert(Math.abs(Number(after.input_i) - TARGET_LUFS) <= 0.5, `${job.id}: loudness ${after.input_i} LUFS is outside target`);
  assert(Number(after.input_tp) <= -1, `${job.id}: true peak ${after.input_tp} dBTP is unsafe`);

  const item = {
    id: job.id,
    classification: "INTERNAL_MASTER_CANDIDATE",
    output: path.relative(repo, master),
    raw: path.relative(repo, raw),
    sha256: sha256(master),
    sizeBytes: fs.statSync(master).size,
    durationSeconds: Number(info.format.duration),
    audioInput: {
      path: `ODDCHAPTER_BRAND/10_FILM/remotion/public/audio/batch04/${job.audio}`,
      sha256: sha256(path.join(publicDir, "audio", "batch04", job.audio)),
    },
    technical: {
      video: { codec: video.codec_name, width: video.width, height: video.height, fps: video.r_frame_rate, pixelFormat: video.pix_fmt },
      audio: { codec: audio.codec_name, sampleRate: Number(audio.sample_rate), channels: audio.channels },
      loudness: { inputLufs: Number(after.input_i), truePeakDb: Number(after.input_tp) },
    },
    visualQcStills: Object.fromEntries(Object.entries(stillFrames).map(([name]) => [name, path.relative(repo, path.join(jobQc, `${name}.png`))])),
    assetPolicy: "owner-authorised original-only exception; code-drawn diagrams and typography; no third-party visual asset",
  };
  fs.writeFileSync(path.join(reportDir, `${safe}.json`), `${JSON.stringify(item, null, 2)}\n`);
  rendered.push(item);
  console.log(`master: ${item.output} · ${item.durationSeconds.toFixed(3)}s · ${item.sha256}`);
}

const report = {
  generatedAt: new Date().toISOString(),
  classification: "INTERNAL_MASTER_CANDIDATE",
  ownerException: path.relative(repo, exceptionFile),
  renderer: { engine: browser.engine, version: browser.version },
  policy: "No upload, queue, schedule, or Drive verification is performed by this render command.",
  rendered,
};
fs.writeFileSync(path.join(reportDir, "render-report.json"), `${JSON.stringify(report, null, 2)}\n`);
console.log(`completed ${rendered.length} Batch 04 internal master candidate(s)`);
