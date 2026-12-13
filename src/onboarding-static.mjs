import { createReadStream } from "node:fs";
import { stat } from "node:fs/promises";
import { resolve, sep, extname } from "node:path";
import { pipeline } from "node:stream/promises";

const mime = {
  ".html": "text/html; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".webp": "image/webp",
  ".mp4": "video/mp4",
  ".webm": "video/webm",
  ".vtt": "text/vtt; charset=utf-8",
  ".woff2": "font/woff2",
  ".svg": "image/svg+xml",
};

export async function serveOnboarding(req, res, pathname, serverRoot) {
  if (pathname === "/api/admin-guide/status" && req.method === "GET") {
    res.writeHead(200, { "Content-Type": "application/json; charset=utf-8", "Cache-Control": "no-store" })
      .end(JSON.stringify({ available: false }));
    return true;
  }
  if (pathname !== "/onboarding" && !pathname.startsWith("/onboarding/")) return false;
  if (req.method !== "GET" && req.method !== "HEAD") {
    res.writeHead(405, { Allow: "GET, HEAD" }).end();
    return true;
  }
  if (pathname === "/onboarding") {
    res.writeHead(308, { Location: "/onboarding/" }).end();
    return true;
  }

  const roots = [
    resolve(serverRoot, "onboarding/apps/web/dist"),
    resolve(serverRoot, "../onboarding/apps/web/dist"),
  ];
  const root = (await stat(roots[0]).catch(() => null))?.isDirectory() ? roots[0] : roots[1];
  let relative;
  try { relative = decodeURIComponent(pathname.slice("/onboarding/".length)); }
  catch { res.writeHead(400).end(); return true; }
  if (relative.includes("\\") || relative.includes("\0") || relative.split("/").includes("..")) {
    res.writeHead(400).end();
    return true;
  }

  const fallback = !extname(relative);
  const file = resolve(root, fallback ? "index.html" : relative);
  if (!file.startsWith(root + sep)) {
    res.writeHead(404).end();
    return true;
  }
  const info = await stat(file).catch(() => null);
  if (!info?.isFile()) {
    const hasBuild = Boolean(await stat(resolve(root, "index.html")).catch(() => null));
    res.writeHead(hasBuild ? 404 : 503, { "Content-Type": "text/plain; charset=utf-8" })
      .end(hasBuild ? "파일을 찾을 수 없습니다." : "onboarding 폴더에서 npm ci와 npm run build를 실행해 주세요.");
    return true;
  }

  const headers = {
    "Content-Type": mime[extname(file)] || "application/octet-stream",
    "Cache-Control": relative.startsWith("assets/") ? "public, max-age=31536000, immutable" : "no-cache",
    "Accept-Ranges": "bytes",
  };
  let start = 0;
  let end = info.size - 1;
  const range = /^bytes=(\d*)-(\d*)$/.exec(req.headers.range ?? "");
  if (range && (range[1] || range[2])) {
    if (range[1]) {
      start = Number(range[1]);
      if (range[2]) end = Math.min(end, Number(range[2]));
    } else {
      start = Math.max(0, info.size - Number(range[2]));
    }
    if (!Number.isSafeInteger(start) || start > end || start >= info.size) {
      res.writeHead(416, { "Content-Range": "bytes */" + info.size }).end();
      return true;
    }
    headers["Content-Range"] = "bytes " + start + "-" + end + "/" + info.size;
  }
  headers["Content-Length"] = String(end - start + 1);
  res.writeHead(headers["Content-Range"] ? 206 : 200, headers);
  if (req.method === "HEAD" || !info.size) res.end();
  else {
    try { await pipeline(createReadStream(file, { start, end }), res); }
    catch (err) { if (!res.destroyed) res.destroy(err); }
  }
  return true;
}

