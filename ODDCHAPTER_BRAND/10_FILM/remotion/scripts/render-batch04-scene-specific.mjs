/* Render approved scene-specific Batch 04 compositions.
 * This creates internal review masters only. No Drive upload, Zernio queue,
 * schedule, or publication operation is performed here. */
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
const outRoot = path.join(root, "output", "batch04-scene-specific");
const masterDir = path.join(outRoot, "masters");
const qcDir = path.join(outRoot, "qc");
const reportDir = path.join(outRoot, "reports");
const FFMPEG = ffmpegInstaller.path;
const FFPROBE = ffprobeInstaller.path;
const targetLufs = -14;
const jobs = [
  { id: "B04-S02-SCENE-SPECIFIC", audio: "B04-S02_cottingley-fairies_final.mp3", output: "B04-S02_cottingley-fairies_scene-specific_internal-master.mp4", frames: 1695 },
  { id: "B04-S06-SCENE-SPECIFIC", audio: "B04-S06_clever-hans_final.mp3", output: "B04-S06_clever-hans_scene-specific_internal-master.mp4", frames: 1527 },
  { id: "B04-S07-SCENE-SPECIFIC", audio: "B04-S07_piltdown-man_final.mp3", output: "B04-S07_piltdown-man_scene-specific_internal-master.mp4", frames: 1471 },
  { id: "B04-S15-SCENE-SPECIFIC", audio: "B04-S15_hitler-diaries_final.mp3", output: "B04-S15_document-verification_scene-specific_internal-master.mp4", frames: 1707 },
  { id: "B04-S16-SCENE-SPECIFIC", audio: "B04-S16_sokal-affair_final.mp3", output: "B04-S16_sokal-affair_scene-specific_internal-master.mp4", frames: 1334 },
];
const requested = process.argv.slice(2);
const selected = requested.length ? jobs.filter((job) => requested.includes(job.id)) : jobs;
if (!selected.length || (requested.length && selected.length !== requested.length)) throw new Error(`Unknown scene-specific composition: ${requested.join(", ")}`);
const assert = (condition, message) => { if (!condition) throw new Error(message); };
const sha = (file) => crypto.createHash("sha256").update(fs.readFileSync(file)).digest("hex");
const probe = (file) => JSON.parse(execFileSync(FFPROBE, ["-v", "error", "-show_entries", "format=duration,size:stream=codec_name,codec_type,width,height,r_frame_rate,pix_fmt,sample_rate,channels", "-of", "json", file], { encoding: "utf8" }));
const measure = (file) => {
  const r = spawnSync(FFMPEG, ["-hide_banner", "-i", file, "-af", `loudnorm=I=${targetLufs}:TP=-1.5:LRA=9:print_format=json`, "-f", "null", "-"], { encoding: "utf8", maxBuffer: 16 * 1024 * 1024 });
  if (r.error || r.status !== 0) throw new Error(`loudness failed: ${file}`);
  const match = `${r.stdout || ""}${r.stderr || ""}`.match(/\{[^{}]*"input_i"[^{}]*\}/s);
  if (!match) throw new Error(`loudness parse failed: ${file}`);
  return JSON.parse(match[0]);
};
for (const job of selected) assert(fs.existsSync(path.join(publicDir, "audio", "batch04", job.audio)), `Missing VO: ${job.audio}`);
fs.mkdirSync(masterDir, { recursive: true }); fs.mkdirSync(qcDir, { recursive: true }); fs.mkdirSync(reportDir, { recursive: true });
const browser = await resolveChromium();
const browserOptions = { browserExecutable: browser.executablePath, chromiumOptions: { gl: "swangle" }, args: chromiumArgs };
const serveUrl = await bundle({ entryPoint: path.join(root, "src", "index.ts"), publicDir });
const rendered = [];
for (const job of selected) {
  const composition = await selectComposition({ serveUrl, id: job.id, ...browserOptions });
  assert(composition.width === 1080 && composition.height === 1920 && composition.fps === 30 && composition.durationInFrames === job.frames, `${job.id}: contract mismatch`);
  const slug = job.id.toLowerCase(); const jobQc = path.join(qcDir, slug); fs.mkdirSync(jobQc, { recursive: true });
  const stills = { opening: 12, scene_02: Math.ceil(job.frames / 6) + 18, scene_03: Math.ceil(job.frames / 3) + 18, scene_04: Math.ceil(job.frames / 2) + 18, scene_05: Math.ceil(job.frames * 4 / 6) + 18, scene_06: job.frames - 65, outro: job.frames - 10 };
  for (const [name, frame] of Object.entries(stills)) await renderStill({ composition, serveUrl, output: path.join(jobQc, `${name}.png`), frame, ...browserOptions });
  const raw = path.join(masterDir, `${path.parse(job.output).name}_raw.mp4`); const master = path.join(masterDir, job.output);
  await renderMedia({ composition, serveUrl, codec: "h264", outputLocation: raw, audioCodec: "aac", audioBitrate: "192k", videoBitrate: "8M", x264Preset: "medium", pixelFormat: "yuv420p", concurrency: 2, imageFormat: "png", ...browserOptions });
  const first = measure(raw);
  execFileSync(FFMPEG, ["-y", "-hide_banner", "-loglevel", "error", "-i", raw, "-map", "0:v:0", "-map", "0:a:0", "-c:v", "copy", "-af", `loudnorm=I=${targetLufs}:TP=-1.5:LRA=9:measured_I=${first.input_i}:measured_TP=${first.input_tp}:measured_LRA=${first.input_lra}:measured_thresh=${first.input_thresh}:offset=${first.target_offset}:linear=true,aresample=48000`, "-c:a", "aac", "-b:a", "192k", "-ar", "48000", "-ac", "2", "-movflags", "+faststart", master]);
  const info = probe(master); const video = info.streams.find((s) => s.codec_type === "video"); const audio = info.streams.find((s) => s.codec_type === "audio"); const loud = measure(master);
  assert(video?.codec_name === "h264" && video.width === 1080 && video.height === 1920 && video.r_frame_rate === "30/1" && video.pix_fmt === "yuv420p", `${job.id}: video QC failed`);
  assert(audio?.codec_name === "aac" && audio.sample_rate === "48000" && audio.channels === 2, `${job.id}: audio QC failed`);
  assert(Math.abs(Number(loud.input_i) - targetLufs) <= 0.5 && Number(loud.input_tp) <= -1, `${job.id}: loudness QC failed`);
  const report = { id: job.id, classification: "INTERNAL_SCENE_SPECIFIC_REVIEW_CANDIDATE", output: path.relative(repo, master), raw: path.relative(repo, raw), sha256: sha(master), sizeBytes: fs.statSync(master).size, durationSeconds: Number(info.format.duration), technical: { video: { codec: video.codec_name, width: video.width, height: video.height, fps: video.r_frame_rate, pixelFormat: video.pix_fmt }, audio: { codec: audio.codec_name, sampleRate: Number(audio.sample_rate), channels: audio.channels }, loudness: { inputLufs: Number(loud.input_i), truePeakDb: Number(loud.input_tp) } }, visualQcStills: Object.fromEntries(Object.keys(stills).map((name) => [name, path.relative(repo, path.join(jobQc, `${name}.png`))])), assetPolicy: "Original scene-specific AI illustrations, permanently labelled ILUSTRASI AI · BUKAN ARSIP. No release, queue, or public scheduling authorization implied." };
  fs.writeFileSync(path.join(reportDir, `${slug}.json`), `${JSON.stringify(report, null, 2)}\n`); rendered.push(report); console.log(`master: ${report.output} · ${report.sha256}`);
}
fs.writeFileSync(path.join(reportDir, "render-report.json"), `${JSON.stringify({ generatedAt: new Date().toISOString(), classification: "INTERNAL_SCENE_SPECIFIC_REVIEW_CANDIDATE", policy: "No Drive, Zernio, queue, schedule, or publication performed by renderer.", rendered }, null, 2)}\n`);
