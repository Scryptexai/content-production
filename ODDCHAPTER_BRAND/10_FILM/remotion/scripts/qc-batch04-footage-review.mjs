/* Technical QC for footage-led Batch 04 internal review candidates.
 * It verifies delivery format and render provenance only. It does not clear
 * assets, approve editorial content, upload to Drive, schedule, or publish. */
import crypto from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import url from "node:url";
import { execFileSync, spawnSync } from "node:child_process";
import ffmpegInstaller from "@ffmpeg-installer/ffmpeg";
import ffprobeInstaller from "@ffprobe-installer/ffprobe";

const here = path.dirname(url.fileURLToPath(import.meta.url));
const root = path.resolve(here, "..");
const repo = path.resolve(root, "..", "..", "..");
const outputRoot = path.join(root, "output", "batch04-footage-review");
const reports = path.join(outputRoot, "reports");
const qcDir = path.join(outputRoot, "qc");
const FFMPEG = ffmpegInstaller.path;
const FFPROBE = ffprobeInstaller.path;
const ids = ["b04-s02-footage-review", "b04-s06-footage-review", "b04-s07-footage-review", "b04-s15-footage-review", "b04-s16-footage-review"];

const sha256 = (file) => crypto.createHash("sha256").update(fs.readFileSync(file)).digest("hex");
const probe = (file) => JSON.parse(execFileSync(FFPROBE, [
  "-v", "error", "-show_entries", "format=duration,size,format_name:stream=codec_name,codec_type,width,height,r_frame_rate,avg_frame_rate,pix_fmt,sample_rate,channels", "-of", "json", file,
], { encoding: "utf8" }));
const measure = (file) => {
  const run = spawnSync(FFMPEG, ["-hide_banner", "-i", file, "-af", "loudnorm=print_format=json", "-f", "null", "-"], { encoding: "utf8", maxBuffer: 16 * 1024 * 1024 });
  if (run.error || run.status !== 0) throw new Error(`ffmpeg loudness measurement failed for ${file}`);
  const match = `${run.stdout || ""}${run.stderr || ""}`.match(/\{[^{}]*"input_i"[^{}]*\}/s);
  if (!match) throw new Error(`No loudnorm JSON for ${file}`);
  return JSON.parse(match[0]);
};

let failures = 0;
const results = [];
for (const id of ids) {
  const reportFile = path.join(reports, `${id}.json`);
  const checks = [];
  const check = (name, ok, detail) => {
    checks.push({ name, ok, detail });
    if (!ok) failures++;
  };
  if (!fs.existsSync(reportFile)) {
    check("render report", false, "missing");
    results.push({ id, checks, passed: false });
    continue;
  }
  const render = JSON.parse(fs.readFileSync(reportFile, "utf8"));
  const master = path.join(repo, render.output);
  check("classification", render.classification === "INTERNAL_FOOTAGE_REVIEW_CANDIDATE", render.classification);
  check("master exists", fs.existsSync(master), render.output);
  if (fs.existsSync(master)) {
    const info = probe(master);
    const video = info.streams.find((item) => item.codec_type === "video");
    const audio = info.streams.find((item) => item.codec_type === "audio");
    const loudness = measure(master);
    check("container", info.format.format_name.includes("mp4"), info.format.format_name);
    check("video codec", video?.codec_name === "h264", video?.codec_name);
    check("dimensions", video?.width === 1080 && video?.height === 1920, `${video?.width}x${video?.height}`);
    check("pixel format", video?.pix_fmt === "yuv420p", video?.pix_fmt);
    check("frame rate", video?.avg_frame_rate === "30/1", video?.avg_frame_rate);
    check("audio codec", audio?.codec_name === "aac", audio?.codec_name);
    check("audio format", Number(audio?.sample_rate) === 48000 && audio?.channels === 2, `${audio?.sample_rate}Hz ${audio?.channels}ch`);
    check("duration", Math.abs(Number(info.format.duration) - render.durationSeconds) < 0.05, `${info.format.duration}s`);
    check("master sha256", sha256(master) === render.sha256, sha256(master));
    check("loudness", Math.abs(Number(loudness.input_i) + 14) <= 0.5, `${loudness.input_i} LUFS`);
    check("true peak", Number(loudness.input_tp) <= -1, `${loudness.input_tp} dBTP`);
  }
  for (const [name, relative] of Object.entries(render.visualQcStills ?? {})) {
    const still = path.join(repo, relative);
    check(`visual still: ${name}`, fs.existsSync(still) && fs.statSync(still).size > 10_000, relative);
  }
  results.push({ id, output: render.output, checks, passed: checks.every((item) => item.ok) });
}

const report = {
  classification: "TECHNICAL_QC_ONLY",
  publicationAuthorised: false,
  assetRightsCleared: false,
  generatedAt: new Date().toISOString(),
  result: failures ? "fail" : "pass",
  totalChecks: results.reduce((sum, item) => sum + item.checks.length, 0),
  failedChecks: failures,
  results,
};
fs.mkdirSync(qcDir, { recursive: true });
fs.writeFileSync(path.join(qcDir, "qc-report.json"), `${JSON.stringify(report, null, 2)}\n`);
for (const result of results) {
  console.log(`\n${result.id}`);
  for (const check of result.checks) console.log(`  ${check.ok ? "PASS" : "FAIL"} ${check.name}: ${check.detail}`);
}
console.log(`\nBatch 04 footage review QC: ${report.result.toUpperCase()} · ${report.totalChecks - failures}/${report.totalChecks} checks passed`);
process.exit(failures ? 1 : 0);
