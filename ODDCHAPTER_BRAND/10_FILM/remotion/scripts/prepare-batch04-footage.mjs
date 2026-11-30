/* Copy the fetched Batch 04 review footage into Remotion's static public tree.
 * The source clips remain the workflow-owned files under repo/footage/batch04;
 * public/footage is ignored runtime material and is never a second source of
 * provenance. This script deliberately only accepts the dedicated batch folder.
 */
import fs from "node:fs";
import path from "node:path";
import url from "node:url";

const here = path.dirname(url.fileURLToPath(import.meta.url));
const root = path.resolve(here, "..");
const repo = path.resolve(root, "..", "..", "..");
const source = path.join(repo, "footage", "batch04");
const destination = path.join(root, "public", "footage", "batch04");

if (!fs.existsSync(source)) throw new Error(`Missing fetched footage directory: ${source}`);
const clips = fs.readdirSync(source).filter((name) => name.startsWith("b04_") && name.endsWith(".mp4")).sort();
if (clips.length !== 31) throw new Error(`Expected 31 Batch 04 source clips, found ${clips.length}`);

fs.mkdirSync(destination, { recursive: true });
for (const name of clips) {
  const input = path.join(source, name);
  const output = path.join(destination, name);
  const srcSize = fs.statSync(input).size;
  if (fs.existsSync(output) && fs.statSync(output).size === srcSize) continue;
  fs.copyFileSync(input, output);
}

console.log(`prepared ${clips.length} Batch 04 footage clip(s) → ${path.relative(repo, destination)}`);
