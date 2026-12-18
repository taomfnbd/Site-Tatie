import { createServer } from "node:http";
import { createReadStream } from "node:fs";
import { stat } from "node:fs/promises";
import { extname, join, normalize } from "node:path";

const root = join(import.meta.dirname, "dist");
const port = Number(process.env.PORT || 3000);

const types = {
  ".html": "text/html; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".xml": "application/xml; charset=utf-8",
  ".txt": "text/plain; charset=utf-8",
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".webp": "image/webp",
  ".avif": "image/avif",
  ".svg": "image/svg+xml",
  ".ico": "image/x-icon",
  ".woff2": "font/woff2",
  ".webmanifest": "application/manifest+json",
};

const securityHeaders = {
  "X-Frame-Options": "DENY",
  "X-Content-Type-Options": "nosniff",
  "Referrer-Policy": "strict-origin-when-cross-origin",
  "Permissions-Policy": "camera=(), microphone=(), geolocation=()",
  "Strict-Transport-Security": "max-age=63072000; includeSubDomains; preload",
  "Content-Security-Policy":
    "default-src 'self'; script-src 'self'; style-src 'self' 'unsafe-inline'; img-src 'self' data: https://quest-media-storage-bucket.s3.us-east-2.amazonaws.com https://raw.githubusercontent.com; font-src 'self'; connect-src 'self'; frame-src 'none'; object-src 'none'; base-uri 'self'; form-action 'self'; frame-ancestors 'none'; upgrade-insecure-requests",
};

function cacheControl(path) {
  if (path.startsWith("/assets/")) return "public, max-age=31536000, immutable";
  if (path.startsWith("/images/")) return "public, max-age=86400";
  if (path === "/version.json") return "no-store";
  return "public, max-age=0, must-revalidate";
}

async function findFile(path) {
  const candidates = path.endsWith("/")
    ? [path + "index.html"]
    : [path, path + ".html", path + "/index.html"];
  for (const candidate of candidates) {
    const file = normalize(join(root, candidate));
    if (!file.startsWith(root)) return null;
    const info = await stat(file).catch(() => null);
    if (info?.isFile()) return { file, size: info.size };
  }
  return null;
}

function send(res, status, headers, file, method) {
  res.writeHead(status, { ...securityHeaders, ...headers });
  if (method === "HEAD" || !file) return res.end();
  createReadStream(file).on("error", () => res.destroy()).pipe(res);
}

function redirect(res, status, location) {
  res.writeHead(status, { ...securityHeaders, Location: location });
  res.end();
}

async function handle(req, res) {
  const url = new URL(req.url, "http://localhost");
  const path = decodeURIComponent(url.pathname);
  if (path === "/admin" || path.startsWith("/admin/"))
    return redirect(res, 302, "/?admin");
  if (path.startsWith("/api/") || path.startsWith("/media/")) {
    const noindex = { "Cache-Control": "no-store", "X-Robots-Tag": "noindex, nofollow" };
    if (path === "/api/audience/event" && req.method === "POST") {
      req.resume();
      return send(res, 204, noindex, null, "HEAD");
    }
    return send(res, 404, { ...noindex, "Content-Type": "application/json" }, null, "HEAD");
  }
  if (!["GET", "HEAD"].includes(req.method)) {
    res.writeHead(405, { ...securityHeaders, Allow: "GET, HEAD" });
    return res.end();
  }
  if (path.endsWith(".html") && path !== "/404.html") {
    const clean = path === "/index.html" ? "/" : path.slice(0, -5);
    return redirect(res, 301, clean + url.search);
  }
  if (path.length > 1 && path.endsWith("/"))
    return redirect(res, 301, path.slice(0, -1) + url.search);
  const found = await findFile(path);
  if (found) {
    const headers = {
      "Content-Type": types[extname(found.file)] || "application/octet-stream",
      "Content-Length": found.size,
      "Cache-Control": cacheControl(path),
    };
    return send(res, 200, headers, found.file, req.method);
  }
  const notFound = await findFile("/404.html");
  return send(res, 404, {
    "Content-Type": types[".html"],
    "Cache-Control": cacheControl(path),
  }, notFound?.file, req.method);
}

createServer((req, res) => {
  handle(req, res).catch((error) => {
    console.error(error);
    if (!res.headersSent) res.writeHead(500);
    res.end();
  });
}).listen(port, "0.0.0.0", () => console.log("Site Tatie sur le port " + port));
