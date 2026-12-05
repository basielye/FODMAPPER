// Tiny static server for browser tests: serves dist-mock/ (or the folder given) and stands in for the
// artifact host's /_blob/<id> asset URLs used by the MOCK assets capability. Test use only.
const http = require("node:http");
const fs = require("node:fs");
const path = require("node:path");

function start(dir, port) {
  const blobs = new Map();
  const types = { ".html": "text/html; charset=utf-8", ".json": "application/json", ".js": "text/javascript", ".svg": "image/svg+xml" };
  const server = http.createServer((req, res) => {
    const url = new URL(req.url, "http://x");
    if (req.method === "POST" && url.pathname === "/__mock_upload") {
      const chunks = [];
      req.on("data", (c) => chunks.push(c));
      req.on("end", () => {
        const id = Math.random().toString(36).slice(2).padEnd(12, "0");
        blobs.set(id, { type: req.headers["content-type"] || "application/octet-stream", body: Buffer.concat(chunks) });
        res.writeHead(200, { "content-type": "application/json" }); res.end(JSON.stringify({ id }));
      });
      return;
    }
    if (req.method === "POST" && url.pathname === "/__mock_delete") { blobs.delete(url.searchParams.get("id")); res.end("{}"); return; }
    if (url.pathname.startsWith("/_blob/")) {
      const b = blobs.get(decodeURIComponent(url.pathname.slice(7)));
      if (!b) { res.writeHead(404); res.end(); return; }
      res.writeHead(200, { "content-type": b.type }); res.end(b.body); return;
    }
    const file = path.join(dir, url.pathname === "/" ? "index.html" : path.normalize(url.pathname).replace(/^(\.\.[/\\])+/, ""));
    if (!file.startsWith(dir) || !fs.existsSync(file)) { res.writeHead(404); res.end(); return; }
    res.writeHead(200, { "content-type": types[path.extname(file)] || "application/octet-stream" });
    fs.createReadStream(file).pipe(res);
  });
  return new Promise((r) => server.listen(port || 0, "127.0.0.1", () => r({ server, port: server.address().port, blobs })));
}
module.exports = { start };
if (require.main === module) {
  start(path.resolve(process.argv[2] || path.join(__dirname, "..", "dist-mock")), Number(process.argv[3] || 8377)).then(({ port }) => console.log("serving on http://127.0.0.1:" + port));
}
