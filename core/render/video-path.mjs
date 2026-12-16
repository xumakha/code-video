import fs from "node:fs";
import path from "node:path";
import os from "node:os";

export function videoPath(name) {
  const dir = path.resolve(process.env.CODE_VIDEO_DIR || path.join(os.homedir(), "Downloads", "video 3d"));
  fs.mkdirSync(dir, { recursive: true });
  return path.join(dir, path.basename(name));
}

export function defaultVideo(target, aspect) {
  const source = target.split("?")[0];
  const filename = path.parse(source);
  const title = filename.name === "index" ? path.basename(filename.dir) : filename.name;
  const slug = title.replace(/[^\p{L}\p{N}_.-]+/gu, "-") || "video";
  return videoPath(slug + "-" + (aspect === "9:16" || aspect === "9x16" ? "9x16" : "16x9") + ".mp4");
}
