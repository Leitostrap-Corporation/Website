// Minimal dev server — serves static files from site root, resolves
// directory-style URLs (e.g. /about/) to their index.html.  Not shipped
// with the generated site; dev/local preview only.
const http = require("http");
const fs = require("fs");
const path = require("path");

const MIME = {
  ".html": "text/html; charset=utf-8",
  ".css": "text/css",
  ".js": "text/javascript",
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".webp": "image/webp",
  ".svg": "image/svg+xml",
  ".ico": "image/x-icon",
  ".json": "application/json",
  ".woff2": "font/woff2",
};

http
  .createServer((req, res) => {
    let urlPath = decodeURIComponent(req.url.split("?")[0]);
    urlPath = urlPath.replace(/^\/(en|es|pt|fr|de)(?=\/|$)/, "") || "/";
    if (urlPath.endsWith("/")) urlPath += "index.html";
    const filePath = path.join(__dirname, urlPath);
    if (!filePath.startsWith(__dirname)) {
      res.writeHead(403).end();
      return;
    }
    fs.readFile(filePath, (err, data) => {
      if (err) {
        res.writeHead(404).end("404");
        return;
      }
      res.writeHead(200, { "Content-Type": MIME[path.extname(filePath)] || "application/octet-stream" });
      res.end(data);
    });
  })
  .listen(8080, "127.0.0.1", () => console.log("serving on http://127.0.0.1:8080"));
