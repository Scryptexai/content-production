/* Render a single twelve-second direction proof before rebuilding Batch 04.
 * It makes no Drive/queue/scheduling/publication action. */
import fs from "node:fs";
import path from "node:path";
import url from "node:url";
import { bundle } from "@remotion/bundler";
import { renderMedia, renderStill, selectComposition } from "@remotion/renderer";
import { chromiumArgs, resolveChromium } from "./chromium.mjs";

const here = path.dirname(url.fileURLToPath(import.meta.url));
const root = path.resolve(here, "..");
const publicDir = path.join(root, "public");
const output = path.join(root, "output", "batch04-scene-specific-proof");
const master = path.join(output, "B04-S02_cottingley_scene-specific-direction-proof.mp4");
const requiredAssets = [
  "assets/batch04-scene-specific/cottingley_01_five-frames.png",
  "assets/batch04-scene-specific/cottingley_02_camera-plates.png",
  "assets/batch04-scene-specific/cottingley_03_cutout-pin.png",
];
for (const asset of requiredAssets) {
  if (!fs.existsSync(path.join(publicDir, asset))) throw new Error(`Missing scene-specific asset: ${asset}`);
}
fs.mkdirSync(output, { recursive: true });
const browser = await resolveChromium();
const browserOptions = { browserExecutable: browser.executablePath, chromiumOptions: { gl: "swangle" }, args: chromiumArgs };
const serveUrl = await bundle({ entryPoint: path.join(root, "src", "index.ts"), publicDir });
const composition = await selectComposition({ serveUrl, id: "B04-S02-SCENE-SPECIFIC-PROOF", ...browserOptions });
if (composition.width !== 1080 || composition.height !== 1920 || composition.durationInFrames !== 360) throw new Error("Direction-proof composition contract mismatch");
for (const frame of [12, 135, 255, 348]) {
  await renderStill({ composition, serveUrl, output: path.join(output, `still-${frame}.png`), frame, ...browserOptions });
}
await renderMedia({
  composition, serveUrl, codec: "h264", outputLocation: master, audioCodec: "aac", audioBitrate: "192k",
  videoBitrate: "8M", x264Preset: "medium", pixelFormat: "yuv420p", concurrency: 2, imageFormat: "png", ...browserOptions,
});
console.log(master);
